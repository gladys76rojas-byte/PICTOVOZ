/* =====================================================================
   frases.js  —  CÓMO SE ARMAN LAS FRASES
   ---------------------------------------------------------------------
   Hay DOS maneras de armar frases:

   A) FRASES EN 2 TOQUES (la principal, pensada para que sea muy fácil)
        paso 1  "home": elige el tipo de frase      (ej. "Ir a un lugar")
        paso 2  "pick": elige la palabra            (ej. "plaza")
        paso 3  "done": se dice sola "Quiero ir a la plaza"

   B) MODO LIBRE ("Otras palabras"): se elige palabra por palabra y se
      forma la oración en la barra de arriba; se dice con el botón Hablar.
   ===================================================================== */

/* ================= A) FRASES EN 2 TOQUES ================= */

// Las palabras que se ofrecen en una frase: salen de la carpeta indicada (f.cat),
// filtradas con f.only (solo estas) y f.skip (menos estas).
// Como salen de la carpeta, lo que agregue el cuidador aparece solo.
function frameItems(f){
  const carpeta = data.c.find(c => c.n === f.cat);
  if(!carpeta) return [];
  return carpeta.t.filter(it =>
    (!f.only || f.only.includes(lc(it.l))) &&
    !(f.skip || []).includes(lc(it.l)));
}

// La oración completa que se dice. Prioridad:
//   1) la frase completa del dibujo (it.p)   2) una especial de la plantilla (say)
//   3) comienzo + palabra, ej. "Quiero" + "agua" = "Quiero agua"
const frameText = (f, it) => it.p || (f.say && f.say[lc(it.l)]) || (f.pre + " " + it.l);

// Primera ficha de la tira ("Quiero", "Me siento"...).
const frameChip = f => stripChip(arImg(f.chip[1], f.chip[2]), f.chip[0]);

// PASO 1 — botones grandes del inicio (uno por tipo de frase).
function renderFrames(){
  const g = $("#gFrames");
  g.innerHTML = "";
  FRAMES.forEach((f, i) => {
    const b = document.createElement("button");
    b.className = "card folder";                 // "folder" le da la solapita y la flecha ›
    b.style.setProperty("--c", f.c);
    b.appendChild(arImg(f.ar, f.e));
    const l = document.createElement("span");
    l.className = "l";
    l.textContent = f.t;
    b.appendChild(l);
    b.setAttribute("aria-label", f.t);
    b.onclick = () => { buzz(); openFrame(i) };
    g.appendChild(b);
  });
}

// Se tocó un tipo de frase: pasa al paso 2 (o al modo libre).
function openFrame(i){
  const f = FRAMES[i];
  if(f.k === "libre"){                           // "Otras palabras"
    view = "folder";
    if(ci >= data.c.length) ci = 0;
  } else if(!frameItems(f).length){              // la carpeta quedó vacía o no existe
    toast("No hay dibujos para esta frase. Probá con “Otras palabras”.");
    return;
  } else {
    frame = f; pickIt = null; view = "pick";
  }
  refresh();
  alInicio();
}

// PASO 2 — la pregunta y las palabras para elegir.
function renderPick(){
  $("#pAsk").textContent = frame.ask;

  // Tira de arriba: la ficha de la frase + una ficha vacía con "?" (falta elegir).
  const tira = $("#pStrip");
  tira.innerHTML = "";
  tira.appendChild(frameChip(frame));
  const vacia = document.createElement("div");
  vacia.className = "chip ghost";
  vacia.innerHTML = '<span class="pic em">❓</span><span class="t">…</span>';
  tira.appendChild(vacia);

  // Una tarjeta por palabra. Al tocarla → paso 3 y la voz dice la oración sola.
  const g = $("#gPick");
  g.innerHTML = "";
  frameItems(frame).forEach(it => g.appendChild(tile(it, frame.c, () => {
    buzz();
    pickIt = it;
    view = "done";
    refresh();
    alInicio();
    say(frameText(frame, it), true);             // true = sin globo, la frase ya se ve en pantalla
  })));
}

// PASO 3 — la frase lista, en grande.
function renderDone(){
  const tira = $("#dStrip");
  tira.innerHTML = "";
  tira.appendChild(frameChip(frame));
  tira.appendChild(stripChip(pic(pickIt), pickIt.l));
  $("#dText").textContent = frameText(frame, pickIt);
}

// Botones del paso 3.
$("#dAgain").onclick  = () => say(frameText(frame, pickIt), true);                       // decir otra vez
$("#dChange").onclick = () => { view = "pick"; refresh(); alInicio() };                  // volver a elegir
$("#dOk").onclick     = goHome;                                                          // terminar

/* ================= B) MODO LIBRE ("Otras palabras") ================= */

// La barra de arriba: muestra la oración armada. Tocar una ficha la quita.
function renderSent(){
  const d = $("#sent");
  d.innerHTML = "";
  sent.forEach((p, i) => {
    const b = document.createElement("button");
    b.className = "chip";
    b.setAttribute("aria-label", "Quitar " + p.l);
    b.appendChild(pic(p));
    const t = document.createElement("span");
    t.className = "t";
    t.textContent = p.l;
    b.appendChild(t);
    b.onclick = () => { sent.splice(i, 1); renderSent() };
    d.appendChild(b);
  });
  $("#bTalk").classList.toggle("ready", sent.length > 0);     // el botón Hablar "late" si hay algo para decir
}

// Solapas con las carpetas (para cambiar de carpeta sin volver al inicio).
function renderTabs(){
  const t = $("#tabs");
  t.innerHTML = "";
  if(ci >= data.c.length) ci = 0;
  data.c.forEach((k, idx) => {
    const b = document.createElement("button");
    b.className = "tab";
    b.style.setProperty("--c", k.c);
    b.setAttribute("aria-selected", idx === ci);
    b.appendChild(catPic(k));
    const s = document.createElement("span");
    s.textContent = k.n;
    b.appendChild(s);
    b.onclick = () => { ci = idx; renderTabs(); renderGrid(); scanStart() };
    t.appendChild(b);
  });
}

// Los dibujos de la carpeta abierta. Tocar uno lo agrega a la oración.
function renderGrid(){
  const g = $("#gBuild");
  g.innerHTML = "";
  const k = data.c[ci];
  k.t.forEach((it, idx) => g.appendChild(tile(it, k.c, () => {
    if(edit){ openItem(ci, idx); return }
    buzz();
    if(it.p){ say(it.p); return }                  // si tiene frase completa, la dice y no la agrega
    sent.push({e:it.e, l:it.l, img:it.img});
    renderSent();
    if(st.tap) say(it.l);                          // ajuste: decir cada palabra al tocarla
    if(st.back) goHome();                          // ajuste: volver al inicio
  }, {pen:edit})));
  if(edit) g.appendChild(addTile(() => openItem(ci, null)));
  $("#tools").hidden = !edit;
}

// Controles de la barra: Hablar, Borrar (el último) y Vaciar (todo).
$("#bTalk").onclick = () => {
  if(!sent.length){ toast("Primero elegí algunos dibujos"); return }
  say(sent.map(p => p.l).join(" "));
};
$("#bBack").onclick  = () => { sent.pop(); renderSent() };
$("#bClear").onclick = () => {
  sent = [];
  renderSent();
  if("speechSynthesis" in window) speechSynthesis.cancel();
};
