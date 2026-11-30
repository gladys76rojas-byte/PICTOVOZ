/* =====================================================================
   cuidador.js  —  TODO LO QUE USA EL ADULTO QUE CUIDA
   ---------------------------------------------------------------------
     1) Editar dibujos (con fotos)       3) Modo cuidador (activar/salir)
     2) Editar carpetas                  4) Copia de seguridad
   Todo lo que se cambia se guarda en el dispositivo con saveD().
   ===================================================================== */

/* ================= 1) EDITAR DIBUJOS ================= */

// Devuelve la lista de dibujos de un lugar: "q" = frases rápidas, o el número de una carpeta.
const listOf = clave => clave === "q" ? data.q : data.c[clave].t;

// Convierte una foto en un cuadrado de 320x320 y la devuelve como texto (data URL, JPEG).
// Se achica para que ocupe poco lugar en el dispositivo.
function readPhoto(archivo){
  return new Promise((ok, error) => {
    const lector = new FileReader();
    lector.onload = () => {
      const im = new Image();
      im.onload = () => {
        const S = 320;
        const c = document.createElement("canvas");
        c.width = c.height = S;
        const m = Math.min(im.width, im.height);                   // lado del cuadrado central
        c.getContext("2d").drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, S, S);
        ok(c.toDataURL("image/jpeg", .78));
      };
      im.onerror = error;
      im.src = lector.result;
    };
    lector.onerror = error;
    lector.readAsDataURL(archivo);
  });
}

// Vista previa del dibujo que se está editando: foto → pictograma → emoji.
function previewItem(){
  const p = $("#ipv");
  p.innerHTML = "";
  if(ed.img){
    const i = new Image(); i.src = ed.img; i.alt = "Foto"; p.appendChild(i);
  } else if(arId($("#il").value.trim())){
    const i = new Image(); i.src = "pictos/" + arId($("#il").value.trim()) + ".png"; i.alt = "Dibujo"; i.className = "ar"; p.appendChild(i);
  } else {
    p.textContent = $("#ie").value.trim() || "🖼️";
  }
  $("#bNoImg").hidden = !ed.img;
}

// Abre la ventana de edición. idx === null significa "dibujo nuevo".
function openItem(clave, idx){
  const it = idx === null ? {e:"", l:"", p:"", img:""} : listOf(clave)[idx];
  ed = {key: clave, idx, img: it.img};
  $("#ti").textContent = idx === null ? "Nuevo dibujo" : "Editar dibujo";
  $("#ie").value = it.e; $("#il").value = it.l; $("#ip").value = it.p;

  // Menú "Dónde va": Necesito + todas las carpetas.
  const w = $("#iw");
  w.innerHTML = "";
  const o0 = document.createElement("option");
  o0.value = "q"; o0.textContent = "💬 Necesito (se dice solo)";
  w.appendChild(o0);
  data.c.forEach((k, i) => {
    const o = document.createElement("option");
    o.value = i; o.textContent = k.i + " " + k.n;
    w.appendChild(o);
  });
  w.value = String(clave);

  ["#iPrev", "#iNext", "#iDel"].forEach(s => $(s).hidden = idx === null);   // no tiene sentido en uno nuevo
  previewItem();
  $("#dlgI").showModal();
}

$("#ie").oninput = $("#il").oninput = () => { if(!ed.img) previewItem() };
$("#bCam").onclick = () => $("#fCam").click();          // abre la cámara
$("#bGal").onclick = () => $("#fGal").click();          // abre la galería
$("#bNoImg").onclick = () => { ed.img = ""; previewItem() };
[$("#fCam"), $("#fGal")].forEach(f => f.onchange = async e => {
  const archivo = e.target.files[0];
  e.target.value = "";
  if(!archivo) return;
  try{ ed.img = await readPhoto(archivo); previewItem() }
  catch(err){ toast("No se pudo leer la foto") }
});

// Guardar el dibujo (nuevo, editado o movido a otra carpeta).
$("#iSave").onclick = () => {
  const e = $("#ie").value.trim(), l = $("#il").value.trim(), p = $("#ip").value.trim();
  if(!l || (!e && !ed.img && !arId(l))){ toast("Falta la palabra y una foto o emoji"); return }

  const wv = $("#iw").value;
  const destino = wv === "q" ? "q" : +wv;
  const obj = {e, l, p, img: ed.img};

  const copia = JSON.stringify(data);                   // por si no hay espacio y hay que deshacer
  if(ed.idx === null) listOf(destino).push(obj);                                  // nuevo
  else if(String(destino) === String(ed.key)) listOf(destino)[ed.idx] = obj;      // editado en el mismo lugar
  else { listOf(ed.key).splice(ed.idx, 1); listOf(destino).push(obj) }            // movido a otro lugar

  if(!saveD()){ data = JSON.parse(copia); return }
  if(destino !== "q") ci = destino;
  $("#dlgI").close();
  refresh();
  toast("Guardado");
};

$("#iDel").onclick = () => {
  if(!confirm("¿Borrar “" + listOf(ed.key)[ed.idx].l + "”?")) return;
  listOf(ed.key).splice(ed.idx, 1);
  saveD();
  $("#dlgI").close();
  refresh();
};

// Mover el dibujo un lugar antes (-1) o después (+1).
function moveItem(d){
  const t = listOf(ed.key), j = ed.idx + d;
  if(j < 0 || j >= t.length) return;
  [t[ed.idx], t[j]] = [t[j], t[ed.idx]];
  ed.idx = j;
  saveD();
  refresh();
}
$("#iPrev").onclick = () => moveItem(-1);
$("#iNext").onclick = () => moveItem(1);
$("#iCancel").onclick = () => $("#dlgI").close();

/* ================= 2) EDITAR CARPETAS ================= */

// Abre la ventana de carpeta. isNew = true para crear una nueva.
function openCat(isNew){
  editingCat = isNew ? null : ci;
  const k = isNew ? {n:"", i:"", c:"#4cc9f0"} : data.c[ci];
  $("#tc").textContent = isNew ? "Nueva categoría" : "Editar categoría";
  $("#cn").value = k.n; $("#cicon").value = k.i; $("#cc").value = k.c;
  $("#cDel").hidden = isNew || data.c.length < 2;        // siempre debe quedar al menos una carpeta
  $("#dlgC").showModal();
  $("#cn").focus();
}
$("#tCat").onclick = () => openCat(false);
$("#tNew").onclick = () => openCat(true);

$("#cSave").onclick = () => {
  const n = $("#cn").value.trim(), i = $("#cicon").value.trim(), c = $("#cc").value;
  if(!n || !i){ toast("Falta el nombre o el emoji"); return }
  if(editingCat === null){ data.c.push({n, i, c, t:[]}); ci = data.c.length - 1; view = "folder" }
  else Object.assign(data.c[editingCat], {n, i, c});
  saveD();
  $("#dlgC").close();
  refresh();
  toast("Guardado");
};
$("#cDel").onclick = () => {
  if(!confirm("¿Borrar la categoría “" + data.c[ci].n + "” con todos sus dibujos?")) return;
  data.c.splice(ci, 1);
  ci = 0; view = "home";
  saveD();
  $("#dlgC").close();
  refresh();
};
$("#cCancel").onclick = () => $("#dlgC").close();

/* ================= 3) MODO CUIDADOR ================= */

// En modo cuidador, al tocar una tarjeta se EDITA en vez de hablar (ver tile() y los render).
function setEdit(v){
  edit = v;
  $("#editBanner").hidden = !v;      // cartel amarillo de arriba
  refresh();
  scanStart();
}
$("#bEditOff").onclick = () => setEdit(false);
$("#bEditOn").onclick = () => {
  $("#dlg").close();
  setEdit(true);
  if(scr !== "talk") go("talk");
  toast("Tocá un dibujo para editarlo. Las palabras de las frases se cambian en “Otras palabras”.");
};

/* ================= 4) COPIA DE SEGURIDAD ================= */

// Guardar: crea un archivo .json con todo (incluidas las fotos) y lo descarga.
$("#bExp").onclick = () => {
  const blob = new Blob([JSON.stringify(data)], {type:"application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "pictovoz-copia.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

// Cargar: lee un .json, comprueba que sirva y reemplaza los datos.
$("#bImp").onclick = () => $("#fileImp").click();
$("#fileImp").onchange = e => {
  const f = e.target.files[0];
  if(!f) return;
  const r = new FileReader();
  r.onload = () => {
    try{
      let d = JSON.parse(r.result);
      if(Array.isArray(d)) d = {q:data.q, c:d};                    // copias de una versión anterior
      if(!d || !Array.isArray(d.q) || !validC(d.c)) throw 0;       // no sirve → salta al catch
      data = {q:d.q.map(ni), c:d.c.map(nc)};
      ci = 0;
      saveD();
      refresh();
      toast("Copia cargada");
    }catch(err){ toast("El archivo no sirve") }
  };
  r.readAsText(f);
  e.target.value = "";
};

// Volver a los datos de fábrica.
$("#bRes").onclick = () => {
  if(!confirm("¿Volver a los dibujos originales? Se pierden tus cambios y fotos.")) return;
  data = defData();
  ci = 0;
  saveD();
  refresh();
  toast("Dibujos originales");
};
