/* =====================================================================
   voz.js  —  LA VOZ DE LA APP (síntesis de voz del navegador)
   ---------------------------------------------------------------------
   Usa la "Web Speech API" (speechSynthesis): el propio dispositivo
   convierte texto en voz. No hace falta internet ni ninguna librería.
   ===================================================================== */

// Nombres de voces que suelen sonar graves/masculinas (para elegirlas primero).
const MALE = /jorge|diego|juan|carlos|pablo|miguel|raul|raúl|enrique|antonio|male|masc|google espa/i;

// Carga las voces en español y llena la lista del menú de Ajustes.
function loadVoices(){
  if(!("speechSynthesis" in window)) return;
  voices = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang));
  const menu = $("#voice");
  menu.innerHTML = "";
  if(!voices.length){ menu.innerHTML = "<option>Voz del dispositivo</option>"; return }

  // Puntaje: las voces graves y latinoamericanas aparecen primero.
  const puntaje = v => (MALE.test(v.name) ? 2 : 0) + (/AR|419|MX|US/i.test(v.lang) ? 1 : 0);
  voices.sort((a, b) => puntaje(b) - puntaje(a));

  voices.forEach(v => {
    const o = document.createElement("option");
    o.value = v.name;
    o.textContent = v.name + " (" + v.lang + ")";
    menu.appendChild(o);
  });
  menu.value = voices.some(v => v.name === st.voice) ? st.voice : voices[0].name;
}

// Globo grande que muestra en pantalla lo que se está diciendo.
let sayT;
function showSay(texto){
  const globo = $("#say");
  globo.textContent = "🔊 " + texto;
  globo.classList.add("show");
  clearTimeout(sayT);
  sayT = setTimeout(() => globo.classList.remove("show"), Math.max(1800, texto.length * 90));
}

// DECIR UN TEXTO EN VOZ ALTA. Es la función más importante de la app.
//   quiet = true → no muestra el globo (se usa cuando el texto ya se ve en pantalla)
function say(texto, quiet){
  if(!texto) return;
  if(!quiet) showSay(texto);
  if(!("speechSynthesis" in window)){ toast("Este navegador no tiene voz"); return }

  speechSynthesis.cancel();                                   // corta lo que se estaba diciendo
  const u = new SpeechSynthesisUtterance(texto);              // "u" = lo que se va a pronunciar
  const v = voices.find(x => x.name === st.voice) || voices[0];
  u.lang = v ? v.lang : "es-AR";
  if(v) u.voice = v;
  u.rate = st.rate;                                           // velocidad
  u.pitch = st.pitch;                                         // tono
  u.volume = 1;
  speechSynthesis.speak(u);
}
