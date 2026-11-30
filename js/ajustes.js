/* =====================================================================
   ajustes.js  —  LA VENTANA DE AJUSTES
   ---------------------------------------------------------------------
   Se abre MANTENIENDO APRETADO el engranaje ⚙️ durante 1 segundo, para
   que el niño no la abra sin querer. Cada ajuste se guarda en "st"
   (ver estado.js) y se conserva aunque se cierre la app.
   ===================================================================== */

// Tamaño de los dibujos: cambia la variable CSS --m (multiplicador).
// El tamaño real también depende de la pantalla (ver styles.css, variable --base).
function applySize(){
  document.documentElement.style.setProperty("--m", ({1:.8, 2:1, 3:1.27})[st.size]);
  $$("#segSize button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.v === st.size));
}

// Alto contraste: se pone data-hc="1" en <html> y el CSS cambia los colores.
const applyHC = () => {
  if(st.hc) document.documentElement.dataset.hc = "1";
  else delete document.documentElement.dataset.hc;
};

// Movimiento y confeti: data-fx="0" le dice al CSS que apague las animaciones.
const applyFX = () => { document.documentElement.dataset.fx = st.fx ? "1" : "0" };

// Abre la ventana mostrando los valores guardados.
function openSettings(){
  $("#rate").value = st.rate;
  $("#pitch").value = st.pitch;
  $("#tap").checked = st.tap;
  $("#back").checked = st.back;
  $("#sfx").checked = st.sfx;
  $("#fx").checked = st.fx;
  $("#hc").checked = st.hc;
  $("#scan").value = String(st.scan);
  $("#dlg").showModal();
}

// ----- Abrir con una pulsación larga (1 segundo) -----
let hold = null, held = false;
const bs = $("#bSet");
bs.onpointerdown = () => {
  held = false;
  bs.classList.add("holding");                    // el botón se va llenando de color
  hold = setTimeout(() => { hold = null; held = true; bs.classList.remove("holding"); openSettings() }, 1000);
};
// Si se suelta antes del segundo, se cancela.
["pointerup", "pointerleave", "pointercancel"].forEach(ev =>
  bs.addEventListener(ev, () => { clearTimeout(hold); bs.classList.remove("holding") }));
bs.oncontextmenu = e => e.preventDefault();
bs.onclick = e => {
  if(held){ held = false; return }
  // detail === 0 = se activó con el teclado (Enter) → se abre directo
  if(e.detail === 0) openSettings();
  else toast("Mantené apretado ⚙️ para abrir los ajustes");
};

// ----- Cada control guarda su valor en "st" -----
$("#close").onclick = () => $("#dlg").close();
$$("#segSize button").forEach(b => b.onclick = () => { st.size = +b.dataset.v; saveS(); applySize() });
$("#rate").oninput   = e => { st.rate  = +e.target.value; saveS() };
$("#pitch").oninput  = e => { st.pitch = +e.target.value; saveS() };
$("#voice").onchange = e => { st.voice = e.target.value; saveS() };
$("#tap").onchange   = e => { st.tap   = e.target.checked; saveS() };
$("#back").onchange  = e => { st.back  = e.target.checked; saveS() };
$("#sfx").onchange   = e => { st.sfx   = e.target.checked; saveS() };
$("#fx").onchange    = e => { st.fx    = e.target.checked; saveS(); applyFX() };
$("#hc").onchange    = e => { st.hc    = e.target.checked; saveS(); applyHC() };
$("#scan").onchange  = e => { st.scan  = +e.target.value; saveS(); scanStart() };
$("#test").onclick   = () => say("Hola, soy PictoVoz. ¿Me escuchás bien?");
