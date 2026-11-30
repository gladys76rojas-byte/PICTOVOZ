/* =====================================================================
   estado.js  —  LA "MEMORIA" DE LA APP
   ---------------------------------------------------------------------
   Idea central de toda la app:
        ESTADO (estas variables)  →  render...() dibuja la pantalla

   Cuando algo cambia (el niño toca algo), se modifica una variable de
   estado y se vuelve a dibujar con refresh(). Nunca se "pega" texto a
   mano en la pantalla: la pantalla siempre sale del estado.
   ===================================================================== */

// ----- Datos que se guardan en el dispositivo -----

// "data" = todo el contenido editable: frases rápidas (q) y carpetas (c).
// Si no hay nada guardado (o está roto) se usan los datos de fábrica.
let data = store.get("pv2_d", null);
data = (data && Array.isArray(data.q) && validC(data.c))
  ? {q:data.q.map(ni), c:data.c.map(nc)}
  : defData();

// "st" = ajustes (settings). Los valores de abajo son los de fábrica;
// lo guardado en el dispositivo los pisa.
let st = Object.assign({
  size: 2,        // tamaño de los dibujos: 1 chico, 2 mediano, 3 grande
  rate: 0.9,      // velocidad de la voz
  pitch: 0.3,     // tono de la voz (bajo = más grave)
  voice: "",      // nombre de la voz elegida
  hc: false,      // alto contraste
  tap: true,      // decir cada palabra al tocarla (modo libre)
  back: false,    // volver al inicio después de elegir una palabra (modo libre)
  sfx: true,      // sonidos de los juegos
  fx: true,       // movimiento y confeti
  scan: 0         // barrido: 0 apagado, o segundos entre cada botón resaltado
}, store.get("pv2_s", {}));

// ----- Variables temporales (se pierden al cerrar la app) -----
let scr = "talk";         // pantalla actual: "talk" (hablar), "games" (elegir juego) o "play" (jugando)
let view = "home";        // dentro de "talk": "home", "pick" (elegir palabra), "done" (frase lista) o "folder" (modo libre)
let frame = null;         // la plantilla de frase elegida (de FRAMES)
let pickIt = null;        // el dibujo elegido en el paso 2
let sent = [];            // la oración armada en modo libre
let ci = 0;               // índice de la carpeta abierta (modo libre)
let edit = false;         // ¿está activado el modo cuidador?
let ed = null;            // el dibujo que se está editando
let editingCat = null;    // la carpeta que se está editando (null = carpeta nueva)
let voices = [];          // voces en español disponibles en el dispositivo
let stars = 0;            // estrellitas ganadas en los juegos
let stopGame = () => {};  // función que detiene el juego actual al salir de él

// Guardar ajustes / datos en el dispositivo.
const saveS = () => store.set("pv2_s", st);
const saveD = () => {
  const ok = store.set("pv2_d", data);
  if(!ok) toast("No hay espacio. Borrá fotos o guardá una copia.");
  return ok;
};
