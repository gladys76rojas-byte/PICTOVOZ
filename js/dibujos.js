/* =====================================================================
   dibujos.js  —  CÓMO SE DIBUJA UNA TARJETA
   ---------------------------------------------------------------------
   Cada dibujo puede mostrarse de 3 maneras. Se elige la primera que exista:
        1) FOTO propia del cuidador      (it.img)
        2) PICTOGRAMA de ARASAAC         (carpeta pictos/, se busca por la palabra)
        3) EMOJI                         (it.e) — respaldo si no hay de los anteriores
   ===================================================================== */

// Busca el número de pictograma de una palabra en la tabla AR (archivo pictos.js).
// Devuelve 0 si no existe.
const arId = clave => (typeof AR !== "undefined" && AR[lc(clave)]) || 0;

// Crea el elemento de un emoji.
function emSpan(emoji){
  const s = document.createElement("span");
  s.className = "pic em";
  s.textContent = emoji || "";
  s.setAttribute("aria-hidden", "true");   // los lectores de pantalla no lo leen (ya está la palabra)
  return s;
}

// Crea la imagen de un pictograma. Si el archivo no carga, se cambia por el emoji.
function arImg(clave, emoji){
  const id = arId(clave);
  if(!id) return emSpan(emoji);
  const img = new Image();
  img.src = "pictos/" + id + ".png";
  img.alt = "";
  img.draggable = false;
  img.className = "pic ar";
  img.onerror = () => img.replaceWith(emSpan(emoji));
  return img;
}

// Devuelve la imagen de un dibujo: foto → pictograma → emoji.
function pic(it){
  if(it.img){
    const img = new Image();
    img.src = it.img;                    // la foto está guardada como texto (data URL)
    img.alt = "";
    img.draggable = false;
    img.className = "pic ph";
    return img;
  }
  return arImg(it.l, it.e);
}

// Pictograma de una carpeta (por su nombre), con el emoji de la carpeta de respaldo.
const catPic = k => arImg(CAT_AR[k.n] || "", k.i);

// TARJETA: un botón con el dibujo, la palabra y (opcional) adornos.
//   it     = el dibujo       color = color de la tarjeta     fn = qué hace al tocarla
//   o.noLabel → sin palabra   o.spk → icono de parlante   o.pen → lápiz (modo cuidador)
function tile(it, color, fn, o = {}){
  const b = document.createElement("button");
  b.className = "card" + (o.cls ? " " + o.cls : "");
  b.style.setProperty("--c", color);              // el CSS usa --c para pintar borde y franja
  b.appendChild(pic(it));

  if(!o.noLabel){
    const l = document.createElement("span");
    l.className = "l";
    l.textContent = it.l;
    b.appendChild(l);
  }
  if(o.spk){                                       // "🔊" = al tocar se dice una frase completa
    const k = document.createElement("span");
    k.className = "spk"; k.textContent = "🔊"; k.setAttribute("aria-hidden", "true");
    b.appendChild(k);
  }
  if(o.pen){                                       // "✏️" = en modo cuidador se edita
    const p = document.createElement("span");
    p.className = "pen"; p.textContent = "✏️"; p.setAttribute("aria-hidden", "true");
    b.appendChild(p);
  }
  b.setAttribute("aria-label", (o.pen ? "Editar " : "") + (it.p || it.l));   // texto para lectores de pantalla
  b.onclick = fn;
  return b;
}

// Tarjeta "➕ Agregar" (solo en modo cuidador).
function addTile(fn, texto = "Agregar"){
  const a = document.createElement("button");
  a.className = "card add";
  a.innerHTML = '<span class="pic em">➕</span><span class="l"></span>';
  a.querySelector(".l").textContent = texto;
  a.onclick = fn;
  return a;
}

// Ficha para la tira de la frase: dibujo + palabra (no es botón, solo se mira).
function stripChip(imagen, texto){
  const d = document.createElement("div");
  d.className = "chip";
  d.appendChild(imagen);
  const t = document.createElement("span");
  t.className = "t";
  t.textContent = texto;
  d.appendChild(t);
  return d;
}

// "Pozo" de palabras para los juegos: todos los dibujos sueltos, sin repetir palabras
// y sin las frases completas (esas no sirven para jugar).
function pool(){
  const m = new Map();
  [...data.q, ...data.c.flatMap(c => c.t)].forEach(it => {
    if(it.l && !it.p){
      const k = lc(it.l);
      if(!m.has(k)) m.set(k, it);
    }
  });
  return [...m.values()];
}
