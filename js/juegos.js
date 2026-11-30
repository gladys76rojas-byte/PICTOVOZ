/* =====================================================================
   juegos.js  —  LOS 4 JUEGOS
   ---------------------------------------------------------------------
   Todos se dibujan dentro del mismo contenedor (#play) y siguen la misma
   regla: cada función de juego recibe el contenedor ("box") y DEVUELVE una
   función que lo detiene (para parar temporizadores al salir del juego).
   Ningún juego castiga los errores: están pensados para jugar sin presión.
   ===================================================================== */

// Arranca un juego. k = código del juego (bub, find, mem, mus).
function launch(k){
  go("play");
  const box = $("#play");
  box.innerHTML = "";
  box.className = "play g-" + k;
  // Se llama a la función del juego y se guarda la que lo detiene.
  stopGame = ({bub:gBub, find:gFind, mem:gMem, mus:gMus})[k](box) || (() => {});
}

/* ---------- 1) BURBUJAS: causa y efecto, no se puede fallar ---------- */
function gBub(box){
  const cielo = document.createElement("div");
  cielo.className = "sky";
  box.appendChild(cielo);

  // Crea una burbuja con un dibujo al azar que sube por el cielo.
  function nueva(){
    const P = pool();
    if(!P.length || cielo.children.length >= 7) return;          // máximo 7 burbujas a la vez
    const it = P[Math.floor(Math.random() * P.length)];
    const tam = 92 + Math.random() * 50;

    const b = document.createElement("button");
    b.className = "bub nox";                                     // "nox" = no entra en el barrido
    b.style.width = b.style.height = tam + "px";
    b.style.fontSize = tam * .5 + "px";
    b.style.left = Math.random() * Math.max(10, cielo.clientWidth - tam) + "px";
    b.style.setProperty("--d", (7 + Math.random() * 5) + "s");   // cuánto tarda en subir
    b.style.setProperty("--h", COLORS[Math.floor(Math.random() * COLORS.length)]);
    b.appendChild(pic(it));
    b.setAttribute("aria-label", "Reventar " + it.l);

    // Reventar: sonido, vibración, estrella y la voz dice la palabra.
    const reventar = e => {
      if(e) e.preventDefault();
      if(b.dataset.p) return;                  // evita reventarla dos veces
      b.dataset.p = 1;
      sfx.pop(); buzz(); star();
      if(st.tap) say(it.l);
      b.classList.add("popped");
      setTimeout(() => b.remove(), 200);
    };
    b.onpointerdown = reventar;                // responde apenas se toca
    b.onclick = () => reventar();
    b.addEventListener("animationend", e => { if(e.animationName === "rise") b.remove() });  // llegó arriba
    cielo.appendChild(b);
  }

  nueva(); nueva();
  const t = setInterval(nueva, 1000);          // una burbuja nueva por segundo
  return () => clearInterval(t);               // función que detiene el juego
}

/* ---------- 2) ¿CUÁL ES?: se dice una palabra y se elige el dibujo ---------- */
function gFind(box){
  let ocupado = false, vivo = true, timer;

  function siguiente(){
    const P = pool();
    if(P.length < 3){ box.textContent = "Agregá más dibujos para jugar"; return }
    ocupado = false;
    const correcta = P[Math.floor(Math.random() * P.length)];
    // 3 opciones: la correcta + 2 distintas, mezcladas.
    const opciones = shuffle([correcta, ...shuffle(P.filter(x => x !== correcta)).slice(0, 2)]);
    const colores = shuffle(COLORS);

    box.innerHTML = "";
    const pregunta = document.createElement("button");
    pregunta.className = "ask";
    pregunta.innerHTML = "🔊 ¿Dónde está <b></b>?";
    pregunta.querySelector("b").textContent = correcta.l;
    pregunta.onclick = () => say("¿Dónde está " + correcta.l + "?");   // repetir la pregunta

    const g = document.createElement("div");
    g.className = "opts";
    opciones.forEach((o, i) => {
      const b = tile(o, colores[i], () => {
        if(ocupado || b.classList.contains("nope")) return;
        if(o === correcta){                                 // ¡acertó!
          ocupado = true;
          b.classList.add("good");
          sfx.ok(); confetti(); star();
          say("¡Muy bien! " + correcta.l);
          timer = setTimeout(() => vivo && siguiente(), 2500);
        } else {                                            // se equivocó: se apaga esa opción, sin castigo
          b.classList.add("nope");
          sfx.no();
          say("Probá otra vez");
        }
      }, {noLabel:true});                                   // sin palabra: hay que reconocer el dibujo
      g.appendChild(b);
    });
    box.append(pregunta, g);
    say("¿Dónde está " + correcta.l + "?");
  }

  siguiente();
  return () => { vivo = false; clearTimeout(timer) };
}

/* ---------- 3) MEMORIA: encontrar los pares (3, 4 o 6) ---------- */
function gMem(box){
  let timer;

  // Pantalla para elegir cuántos pares.
  function elegir(){
    box.innerHTML = "";
    const P = pool();
    const h = document.createElement("h2");
    h.textContent = "¿Cuántos pares?";
    const fila = document.createElement("div");
    fila.className = "picker";
    [[3, "Fácil", "3 pares"], [4, "Medio", "4 pares"], [6, "Difícil", "6 pares"]].forEach(([n, titulo, sub]) => {
      const b = document.createElement("button");
      b.className = "pri big";
      b.innerHTML = "<b>" + titulo + "</b><br><small>" + sub + "</small>";
      b.disabled = P.length < n;                // si no hay suficientes dibujos, se desactiva
      b.onclick = () => empezar(n);
      fila.appendChild(b);
    });
    box.append(h, fila);
  }

  function empezar(n){
    const items = shuffle(pool()).slice(0, n);
    const colores = shuffle(COLORS);
    // El mazo: cada dibujo dos veces (k identifica el par), todo mezclado.
    const mazo = shuffle(items.flatMap((it, k) => [{it, k}, {it, k}]));

    box.innerHTML = "";
    const g = document.createElement("div");
    g.className = "mem";
    g.style.gridTemplateColumns = "repeat(" + (n === 3 ? 3 : 4) + ",1fr)";

    let primera = null, bloqueo = false, encontrados = 0;
    mazo.forEach(d => {
      const b = document.createElement("button");
      b.className = "mc";
      b.style.setProperty("--c", colores[d.k]);
      b.setAttribute("aria-label", "Carta");
      b.innerHTML = '<span class="q">?</span><span class="fc"></span>';     // "?" = dorso, "fc" = frente
      const frente = b.querySelector(".fc");
      frente.appendChild(pic(d.it));
      const l = document.createElement("span");
      l.className = "l"; l.textContent = d.it.l;
      frente.appendChild(l);

      b.onclick = () => {
        if(bloqueo || b.classList.contains("up") || b.classList.contains("done")) return;
        b.classList.add("up");                                   // dar vuelta la carta
        sfx.flip();
        if(st.tap) say(d.it.l);
        if(!primera){ primera = {b, k:d.k}; return }             // era la primera de la pareja

        if(primera.k === d.k){                                   // ¡par encontrado!
          primera.b.classList.replace("up", "done");
          b.classList.replace("up", "done");
          primera = null;
          encontrados++;
          setTimeout(sfx.ok, 250);
          if(encontrados === n) setTimeout(() => {               // ganó
            confetti(); star(2);
            say("¡Ganaste! ¡Muy bien!");
            const otra = document.createElement("button");
            otra.className = "pri big";
            otra.textContent = "🔁 Jugar otra vez";
            otra.onclick = elegir;
            box.appendChild(otra);
          }, 900);
        } else {                                                 // no es par: se dan vuelta de nuevo
          bloqueo = true;
          timer = setTimeout(() => {
            primera.b.classList.remove("up");
            b.classList.remove("up");
            primera = null;
            bloqueo = false;
          }, 1200);
        }
      };
      g.appendChild(b);
    });
    box.appendChild(g);
  }

  elegir();
  return () => clearTimeout(timer);
}

/* ---------- 4) MÚSICA: 8 notas para tocar libremente ---------- */
function gMus(box){
  // Frecuencias (Hz) de la escala de Do mayor.
  const notas = [262, 294, 330, 349, 392, 440, 494, 523];
  const nombres = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si", "Do"];
  const g = document.createElement("div");
  g.className = "pads";
  box.appendChild(g);

  function tocar(i){
    tone(notas[i], .7, "triangle", .4, 0, true);      // true = suena aunque los sonidos estén apagados
    buzz();
    const p = g.children[i];
    p.classList.add("hit");
    setTimeout(() => p.classList.remove("hit"), 150);
  }

  notas.forEach((f, i) => {
    const b = document.createElement("button");
    b.className = "pad";
    b.style.setProperty("--c", COLORS[i]);
    b.textContent = nombres[i];
    b.setAttribute("aria-label", nombres[i]);
    b.onpointerdown = e => { e.preventDefault(); tocar(i) };
    b.onkeydown = e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); tocar(i) } };
    g.appendChild(b);
  });

  // En la computadora también se puede tocar con las teclas 1 a 8.
  const teclas = e => { const i = +e.key - 1; if(i >= 0 && i < 8) tocar(i) };
  document.addEventListener("keydown", teclas);
  return () => document.removeEventListener("keydown", teclas);
}
