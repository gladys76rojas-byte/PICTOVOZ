/* =====================================================================
   main.js  —  ARRANQUE DE LA APP (es el último archivo que se carga)
   ---------------------------------------------------------------------
   Cuando llega acá, ya están definidas todas las funciones de los otros
   archivos. Solo falta preparar la pantalla y mostrarla.
   ===================================================================== */

// 1) Poner los pictogramas en los botones y títulos que en el HTML están vacíos.
$$("#bottom button b").forEach((b, i) => b.replaceChildren(i ? arImg("_jugar", "🎮") : arImg("_hablar", "💬")));
$("#bHome .ic").replaceWith(arImg("_inicio", "🏠"));
$("#hNeed .ic").replaceWith(arImg("ayuda", "🆘"));
$("#hFold .ic").replaceWith(arImg("_hablar", "💬"));

// 2) Aplicar los ajustes guardados y dibujar todo.
applySize();
applyHC();
applyFX();
renderGames();
refresh();
go("talk");

// 3) Cargar las voces (algunos navegadores las entregan un poquito después).
if("speechSynthesis" in window){
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

// 4) Registrar el Service Worker: permite usar la app SIN INTERNET (ver sw.js).
//    Solo funciona si la app se abre desde http(s), no desde un archivo local.
if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
