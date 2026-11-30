# PictoVoz — guía para entender y explicar el código

Comunicador con pictogramas para niños con discapacidad: el niño toca dibujos y la app **dice las frases en voz alta**. Funciona en celular, tablet y PC, **sin internet**, y también se puede usar con **un solo botón** (barrido).

---

## 1. ¿Con qué está hecha?

Solo con las tres tecnologías base de la web. **No usa librerías ni frameworks ni servidor.**

| Tecnología | Para qué se usa acá |
|---|---|
| **HTML** (`index.html`) | El "esqueleto": qué pantallas, botones y ventanas existen |
| **CSS** (`styles.css`) | El aspecto: colores, tamaños, animaciones, adaptación a cada pantalla |
| **JavaScript** (carpeta `js/`) | El comportamiento: qué pasa cuando se toca algo |

Además usa funciones que ya trae el navegador:

- **Web Speech API** → convierte texto en voz (`js/voz.js`)
- **Web Audio API** → fabrica sonidos con ondas, sin archivos de audio (`js/sonidos.js`)
- **localStorage** → guarda datos y ajustes en el dispositivo (`js/utilidades.js`, `js/estado.js`)
- **Service Worker** → permite usar la app sin internet (`sw.js`)
- **Canvas** → achica las fotos que saca el cuidador (`js/cuidador.js`)

---

## 2. Mapa de archivos

```
index.html        esqueleto de la app
styles.css        aspecto
fondo.svg         dibujo de fondo (cielo, arcoíris, globos...)
pictos.js         tabla "palabra → número de pictograma"
pictos/           73 imágenes PNG (pictogramas ARASAAC)
sw.js             Service Worker (modo sin internet)
manifest.json     datos para instalar la app en el celular
icon.svg          ícono de la app
js/
  datos.js        listas fijas: frases rápidas, carpetas, juegos, plantillas de frases
  utilidades.js   herramientas chicas: $, store, shuffle, toast...
  estado.js       "memoria" de la app: datos guardados, ajustes y variables
  voz.js          decir texto en voz alta
  sonidos.js      sonidos de los juegos y confeti
  dibujos.js      cómo se dibuja una tarjeta (foto → pictograma → emoji)
  pantallas.js    navegación entre pantallas
  frases.js       armar frases (2 toques y modo libre)
  cuidador.js     editar dibujos, poner fotos, copia de seguridad
  ajustes.js      ventana de ajustes
  juegos.js       los 4 juegos
  barrido.js      uso con un solo botón
  main.js         arranque
```

**El orden de los `<script>` en `index.html` importa:** cada archivo usa cosas de los anteriores (por eso `datos.js` va primero y `main.js` al final).

---

## 3. La idea central: ESTADO → DIBUJAR

Es lo más importante para explicar. La app **nunca modifica la pantalla "a mano"**. Funciona así:

```
   el niño toca algo
          │
          ▼
   se cambia una variable de ESTADO      (js/estado.js)
          │
          ▼
   refresh() vuelve a DIBUJAR la pantalla  (js/pantallas.js)
```

Las variables de estado más importantes:

| Variable | Qué guarda |
|---|---|
| `data` | Todo el contenido editable (frases rápidas y carpetas). **Se guarda en el dispositivo.** |
| `st` | Los ajustes (voz, tamaño, contraste, barrido...). **Se guardan en el dispositivo.** |
| `scr` | Pantalla grande: `talk` (hablar), `games` (elegir juego), `play` (jugando) |
| `view` | Dentro de "Hablar": `home`, `pick`, `done` o `folder` |
| `frame` / `pickIt` | La plantilla de frase elegida y la palabra elegida |
| `sent` | La oración armada en modo libre |
| `edit` | Si el modo cuidador está activado |

En el HTML **están todas las pantallas a la vez**; `renderView()` solo muestra la que corresponde con el atributo `hidden`.

---

## 4. Recorrido completo de UN toque

**Ejemplo: el niño quiere decir "Quiero ir a la plaza".**

1. **Inicio.** `main.js` llamó a `refresh()` → `renderView()` → `renderFrames()` dibujó los botones de tipos de frase (salen de `FRAMES` en `datos.js`).
2. **Toca "Ir a un lugar".** El `onclick` llama a `openFrame(2)` (`frases.js`). Guarda `frame = FRAMES[2]`, pone `view = "pick"` y llama a `refresh()`.
3. **Se dibuja el paso 2.** `renderPick()` muestra la pregunta "¿A dónde querés ir?" y una tarjeta por palabra. Las palabras salen de la carpeta "Lugares y cosas" filtradas por `frameItems()` (solo casa, escuela, plaza...).
4. **Toca "plaza".** Se guarda `pickIt`, se pone `view = "done"` y se llama a `say(frameText(frame, pickIt), true)`.
5. **Se arma la oración.** `frameText()` busca primero una frase especial (`say` de la plantilla): `"plaza" → "Quiero ir a la plaza"`. Si no hubiera, usaría `pre + palabra` ("Quiero ir" + "plaza"). Esto resuelve la gramática ("al baño", "a la plaza").
6. **Se pronuncia.** `say()` (`voz.js`) crea un `SpeechSynthesisUtterance` con la voz, velocidad y tono de los ajustes y lo manda a `speechSynthesis.speak()`.
7. **Pantalla "lista".** `renderDone()` muestra la frase grande con **Decir otra vez / Cambiar / Listo**.

> Son **2 toques** y la persona no tiene que apretar "hablar": la frase se dice sola.

---

## 5. Cómo se dibuja cada tarjeta (`dibujos.js`)

`tile(dibujo, color, funciónAlTocar)` crea un `<button class="card">`. La imagen se elige en este orden:

1. **Foto** propia del cuidador (`it.img`, guardada como texto "data URL")
2. **Pictograma** ARASAAC (`pictos/NUMERO.png`, el número sale de la tabla `AR` por la palabra)
3. **Emoji** como respaldo (si no hay nada de lo anterior o la imagen falla)

El color de la tarjeta se pasa al CSS con `b.style.setProperty("--c", color)`; el CSS lo usa para el borde, la franja y la sombra.

---

## 6. Conceptos técnicos (para preguntas del profe)

**Guardado en el dispositivo.** `store.get/set` guardan en `localStorage` como texto JSON. Las fotos del cuidador también se guardan ahí (convertidas a texto base64). Si no hay lugar, `saveD()` avisa y **deshace** el cambio.

**Voz.** `speechSynthesis` usa las voces que ya trae el sistema operativo. `loadVoices()` filtra las de español y pone primero las graves (`MALE`). El tono (`pitch`) y la velocidad (`rate`) son ajustes.

**Sonidos sin archivos.** `tone()` crea un oscilador (genera una onda a cierta frecuencia en Hz) y un "gain" (volumen que sube y baja suave para evitar chasquidos). Las notas del juego de música son frecuencias reales (Do = 262 Hz, Re = 294 Hz...).

**Funciona sin internet (PWA).** `sw.js` es un Service Worker: al instalarse guarda 94 archivos en una caché. Después, ante cada pedido, **prueba internet primero** (para tener lo último) y si falla usa la copia guardada. El número `V` (versión) se sube cuando se cambia la app para que se actualice.

**Barrido (un solo botón).** `barrido.js` resalta un botón tras otro cada X segundos con `setInterval`. Un `click` capturado en todo el documento (`addEventListener(..., true)`) se convierte en "tocar el botón resaltado". La persona puede tocar **en cualquier parte** de la pantalla.

**Se adapta a cualquier pantalla.** En `styles.css`, `--base` (tamaño de las tarjetas) cambia con `@media` según el ancho; `grid-template-columns: repeat(auto-fill, minmax(var(--sz), 1fr))` acomoda solas las columnas. El ajuste "tamaño de dibujos" solo cambia un multiplicador (`--m`).

**Accesibilidad.** Botones grandes; `aria-label` para lectores de pantalla; **alto contraste** (`data-hc`); **modo sin movimiento** (`data-fx` y `prefers-reduced-motion`); los ajustes se abren **manteniendo apretado un segundo** para que el niño no los toque sin querer; los juegos **no castigan** los errores.

**Seguridad de los datos.** Todo queda en el dispositivo: no hay servidor, cuentas ni envío de información. La copia de seguridad es un archivo `.json` que el cuidador guarda y carga a mano.

---

## 7. Decisiones de diseño (el "por qué")

| Decisión | Motivo |
|---|---|
| Pictogramas ARASAAC | Es el estándar de la comunicación aumentativa en español, hecho justamente para esto |
| Frases en 2 toques | Menos pasos = menos esfuerzo; sirve también para quien usa un solo botón |
| La frase se dice sola | No hace falta un tercer toque ni encontrar el botón "hablar" |
| Las instrucciones **no** se dicen en voz alta | La voz de la app es la voz **del niño**; no debe "decir" cosas que él no eligió |
| Palabras de las frases salen de las carpetas | Si el cuidador agrega una foto o palabra, aparece sola en la frase |
| Frases rápidas siempre a la vista | Necesidades urgentes (baño, agua, dolor) en un solo toque |
| Modo cuidador separado | El adulto personaliza con fotos reales (su perro, su casa) sin que el niño lo rompa |
| Código en varios archivos chicos | Cada archivo tiene una sola responsabilidad: más fácil de entender y de cambiar |

---

## 8. Guion para presentar (≈ 5 minutos)

1. **El problema (30 s).** Niños que no pueden hablar necesitan comunicarse; las apps profesionales son caras o difíciles.
2. **Demostración (1 min).** Tocar una frase rápida ("Baño"). Armar "Quiero ir a la plaza" en 2 toques. Mostrar un juego.
3. **Cómo está hecha (1 min).** HTML + CSS + JavaScript puro, sin librerías. Mostrar el mapa de archivos.
4. **La idea clave (1 min).** Estado → dibujar. Mostrar `estado.js` y `refresh()`.
5. **Un toque por dentro (1 min).** Seguir el recorrido de la sección 4 en el código (`frases.js` → `voz.js`).
6. **Detalles destacados (30 s).** Funciona sin internet, se adapta a cada pantalla, sirve con un solo botón, el cuidador pone fotos reales.

---

## 9. Preguntas que pueden hacerte

**¿Por qué no usaron una librería o framework (React, etc.)?**
Porque la app es chica y así carga rápido, funciona sin internet y no depende de nada externo. Con JavaScript puro se entiende todo el flujo.

**¿Dónde se guardan los datos?**
En el dispositivo (`localStorage`). No hay servidor. Se pueden exportar a un archivo `.json`.

**¿Cómo habla?**
Con `speechSynthesis`, que usa las voces del sistema. No se necesita internet.

**¿Qué pasa si falta un pictograma?**
`arImg()` muestra el emoji de respaldo (también si el archivo no carga: `onerror`).

**¿Cómo se agrega una frase nueva?**
Se agrega un objeto a `FRAMES` en `js/datos.js` indicando la carpeta (`cat`), el comienzo (`pre`) y, si hace falta, oraciones especiales (`say`).

**¿Cómo se agrega un pictograma nuevo?**
Se pone el PNG en `pictos/` y se agrega `"palabra": número` en `pictos.js`. Si el cuidador agrega una palabra que ya existe en la tabla, usa ese pictograma sola.

**¿Qué es el barrido?**
Una forma de usar la app con un solo botón: la app resalta las opciones de a una y la persona toca cuando aparece la que quiere.

**¿Y si el niño toca sin querer los ajustes?**
Para abrirlos hay que mantener apretado el engranaje 1 segundo.

**¿Se puede instalar?**
Sí: desde el navegador del celular ("Agregar a pantalla de inicio"), gracias a `manifest.json` y `sw.js`. Tiene que abrirse desde `http(s)`, no desde un archivo suelto.

---

## 10. Cómo abrirla

- **Rápido (sin funciones de instalación):** abrir `index.html` con el navegador.
- **Completa (modo sin internet e instalación):** necesita servirse por `http`. Desde la carpeta del proyecto:

```bash
python -m http.server 8000
```

y abrir `http://localhost:8000`.

---

## 11. Créditos y licencias

- **Pictogramas:** [ARASAAC](https://arasaac.org) — Gobierno de Aragón, autor Sergio Palao. Licencia **CC BY-NC-SA** (uso no comercial, con atribución y misma licencia). El crédito aparece en la ventana de Ajustes.
- **Código:** hecho para este proyecto con HTML, CSS y JavaScript.
