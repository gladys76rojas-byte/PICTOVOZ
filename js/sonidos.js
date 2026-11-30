/* =====================================================================
   sonidos.js  —  SONIDOS Y PREMIOS DE LOS JUEGOS
   ---------------------------------------------------------------------
   Los sonidos NO son archivos de audio: se "fabrican" con la Web Audio
   API (un oscilador genera una nota con una frecuencia en Hz).
   ===================================================================== */

// El "contexto de audio" se crea la primera vez que hace falta
// (los navegadores no dejan sonar nada antes de que la persona toque la pantalla).
let AC;
function ac(){
  if(!AC){
    const K = window.AudioContext || window.webkitAudioContext;
    if(K) AC = new K();
  }
  if(AC && AC.state === "suspended") AC.resume();
  return AC;
}

// Hace sonar UNA nota.
//   f = frecuencia en Hz   d = duración   type = forma de la onda   v = volumen
//   when = en cuántos segundos empieza    force = suena aunque estén apagados los sonidos
function tone(f, d = .2, type = "sine", v = .25, when = 0, force = false){
  if(!st.sfx && !force) return;
  const a = ac(); if(!a) return;
  const o = a.createOscillator();       // genera la onda
  const g = a.createGain();             // controla el volumen
  const t = a.currentTime + when;
  o.type = type;
  o.frequency.value = f;
  // El volumen sube y baja suavemente para que no haya "clicks" feos.
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + .02);
  g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g);
  g.connect(a.destination);             // destination = los parlantes
  o.start(t);
  o.stop(t + d + .05);
}

// Efectos de sonido: cada uno es una o varias notas.
const sfx = {
  ok(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, "triangle", .3, i * .09)) },  // acierto: 4 notas subiendo
  no(){ tone(220, .25, "sine", .18) },                                                      // error suave y grave
  pop(){ tone(450 + Math.random() * 500, .12, "sine", .35) },                               // burbuja: nota al azar
  flip(){ tone(660, .08, "triangle", .2) }                                                  // dar vuelta una carta
};

// Lluvia de papelitos de colores. Cada papelito es un <div> animado con CSS (.cf).
function confetti(){
  if(!st.fx) return;
  for(let i = 0; i < 46; i++){
    const d = document.createElement("div");
    d.className = "cf";
    d.style.left = Math.random() * 100 + "vw";
    d.style.background = COLORS[i % COLORS.length];
    d.style.setProperty("--d", (1.4 + Math.random()) + "s");
    d.style.animationDelay = Math.random() * .3 + "s";
    d.addEventListener("animationend", () => d.remove());   // se borra solo al terminar
    document.body.appendChild(d);
  }
}

// Suma estrellitas al contador de los juegos.
function star(n = 1){
  stars += n;
  $("#stars").textContent = "⭐ " + stars;
}
