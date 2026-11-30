/* =====================================================================
   pantallas.js  —  NAVEGACIÓN Y DIBUJO DE LAS PANTALLAS
   ---------------------------------------------------------------------
   La app tiene 2 niveles de "lugar":
     scr  (pantalla grande):  "talk" = Hablar · "games" = elegir juego · "play" = jugando
     view (dentro de Hablar): "home" = inicio · "pick" = elegir palabra
                              "done" = frase lista · "folder" = modo libre

   En el HTML están TODAS las pantallas; acá solo se muestran u ocultan
   con el atributo "hidden". refresh() vuelve a dibujar lo que está visible.
   ===================================================================== */

// Sube al principio de la pantalla y reinicia el barrido (se usa al cambiar de pantalla).
function alInicio(){
  $("main").scrollTop = 0;
  scanStart();
}

// Dibuja las FRASES RÁPIDAS ("Necesito"). Al tocar una, la voz dice la frase completa.
function renderQuick(){
  const g = $("#gNeed");
  g.innerHTML = "";
  data.q.forEach((it, i) => g.appendChild(
    tile(it, COLORS[i % COLORS.length], () => {
      if(edit){ openItem("q", i); return }          // en modo cuidador se edita en vez de hablar
      buzz();
      say(it.p || it.l);                            // frase completa si existe, si no la palabra
    }, {pen:edit, spk:!edit})
  ));
  if(edit) g.appendChild(addTile(() => openItem("q", null)));
}

// Dibuja las tarjetas de los JUEGOS.
function renderGames(){
  const g = $("#gGames");
  g.innerHTML = "";
  GAMES.forEach(x => {
    const b = tile({e:x.e, l:x.l, p:"", img:""}, x.c, () => launch(x.k));
    b.querySelector(".pic").replaceWith(arImg(x.a, x.e));    // pictograma propio del juego
    g.appendChild(b);
  });
}

// Muestra solo la vista actual (view) y dibuja su contenido.
function renderView(){
  ["home", "pick", "done", "folder"].forEach(n => $("#" + n).hidden = n !== view);
  $(".bar").hidden = view !== "folder";       // la barra de frase libre solo se ve en "Otras palabras"
  if(view === "home"){ renderQuick(); renderFrames() }
  else if(view === "pick") renderPick();
  else if(view === "done") renderDone();
  else { renderTabs(); renderGrid() }
}

// Vuelve a dibujar todo lo que depende del estado.
function refresh(){
  renderView();
  renderSent();
}

// Cambia de pantalla grande. Antes detiene el juego que estaba andando.
function go(pantalla){
  stopGame();
  stopGame = () => {};
  scr = pantalla;
  ["talk", "games", "play"].forEach(n => $("#s-" + n).hidden = n !== pantalla);
  // El botón de abajo de la pantalla actual se marca como "activo" (aria-current).
  $$("#bottom button").forEach(b =>
    b.setAttribute("aria-current", b.dataset.s === (pantalla === "play" ? "games" : pantalla)));
  alInicio();
}

// Vuelve al inicio de "Hablar" y borra la frase en curso.
function goHome(){
  view = "home";
  frame = pickIt = null;
  refresh();
  alInicio();
}

// ----- Botones que navegan -----
// Los 2 botones de abajo. Tocar "Hablar" estando dentro de una frase vuelve al inicio.
$$("#bottom button").forEach(b => b.onclick = () => {
  if(b.dataset.s === "talk" && scr === "talk" && view !== "home") goHome();
  else go(b.dataset.s);
});
$("#bHome").onclick = goHome;                 // "Inicio" (modo libre)
$("#pBack").onclick = goHome;                 // "Atrás" (elegir palabra)
$("#gBack").onclick = () => go("games");      // "Juegos" (volver desde un juego)
