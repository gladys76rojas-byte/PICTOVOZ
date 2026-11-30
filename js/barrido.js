/* =====================================================================
   barrido.js  —  BARRIDO (para usar con UN SOLO BOTÓN / switch)
   ---------------------------------------------------------------------
   Hay personas que no pueden tocar un botón específico de la pantalla pero
   sí pueden apretar UN pulsador. Con el barrido activado:
     1) la app resalta un botón tras otro (cada tantos segundos),
     2) la persona toca en CUALQUIER parte (o aprieta Espacio/Enter),
     3) se "toca" el botón que estaba resaltado en ese momento.
   Se activa en Ajustes → "Barrido" (0 = apagado).
   ===================================================================== */

let scanT = null;          // el temporizador
let scanI = -1;            // posición del botón resaltado
let scanLock = false;      // true mientras la app misma "toca" el botón resaltado

const dialogOpen = () => !!document.querySelector("dialog[open]");

// Lista de botones que se pueden resaltar ahora: los de la pantalla visible + los de abajo.
// Los que tienen clase "nox" (engranaje, burbujas) se excluyen a propósito.
function scanEls(){
  const pantalla = $(".screen:not([hidden])");
  return [
    ...(!$("#editBanner").hidden ? [$("#bEditOff")] : []),
    ...(pantalla ? pantalla.querySelectorAll("button:not(.nox)") : []),
    ...$$("#bottom button")
  ].filter(b => b.offsetParent !== null && !b.disabled);      // solo los que se ven
}

function scanStop(){
  clearInterval(scanT);
  scanT = null;
  $$(".scanning").forEach(e => e.classList.remove("scanning"));
}

// (Re)inicia el barrido desde el primer botón. Se llama cada vez que cambia la pantalla.
function scanStart(){
  scanStop();
  scanI = -1;
  if(!st.scan) return;                                       // apagado
  const paso = () => {
    if(dialogOpen()) return;                                 // pausa mientras hay una ventana abierta
    const L = scanEls();
    if(!L.length) return;
    $$(".scanning").forEach(e => e.classList.remove("scanning"));
    scanI = (scanI + 1) % L.length;                          // siguiente botón (y vuelve al primero)
    L[scanI].classList.add("scanning");                      // el CSS le dibuja el resaltado
    L[scanI].scrollIntoView({block:"nearest", inline:"nearest"});
  };
  paso();
  scanT = setInterval(paso, st.scan * 1000);
}

// Se tocó la pantalla: "toca" el botón resaltado y reinicia el barrido.
function scanPick(){
  const el = $(".scanning");
  if(!el) return;
  scanLock = true;
  try{ el.click() } finally{ scanLock = false }
  scanStart();
}

// Cualquier toque (fase de captura = antes que nadie) se convierte en "elegir lo resaltado".
document.addEventListener("click", e => {
  if(!st.scan || scanLock || dialogOpen() || e.target.closest("#bSet")) return;
  e.stopPropagation();
  e.preventDefault();
  scanPick();
}, true);

// Lo mismo con el teclado: Espacio o Enter.
document.addEventListener("keydown", e => {
  if(st.scan && (e.key === " " || e.key === "Enter") && document.activeElement === document.body && !dialogOpen()){
    e.preventDefault();
    scanPick();
  }
});
