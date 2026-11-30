/* =====================================================================
   datos.js  —  LOS DATOS FIJOS DE LA APP
   ---------------------------------------------------------------------
   Este archivo NO ejecuta nada: solo guarda listas con el contenido
   original de la app (las frases rápidas, las carpetas de palabras, los
   juegos y las "frases" para armar oraciones).

   Un "dibujo" (item) se guarda así:
        { e: "🚽",            emoji (se usa si no hay pictograma ni foto)
          l: "Baño",          la palabra que se ve y se dice
          p: "Quiero ir...",  frase completa opcional (si existe, se dice entera)
          img: "data:..." }   foto propia del cuidador (opcional)
   ===================================================================== */

// Colores vivos que se reparten entre las tarjetas, las burbujas y el confeti.
const COLORS = ["#ff7a8a","#ffc21a","#4fe08a","#4cc9f0","#b99cff","#ff9ec0","#3ed8c8","#ffa94d"];

// 1) FRASES RÁPIDAS ("Necesito"): un toque y la voz dice la frase completa.
//    Formato corto: [emoji, palabra, frase completa]
const Q = [
  ["🚽","Baño","Quiero ir al baño"], ["💧","Agua","Tengo sed, quiero agua"], ["🍽️","Comer","Tengo hambre"],
  ["🆘","Ayuda","Necesito ayuda"],   ["😣","Me duele","Me duele algo"],      ["🛑","Pará","Por favor, pará"],
  ["➕","Más","Quiero más"],         ["✅","Terminé","Ya terminé"],          ["🎮","Jugar","Quiero jugar"],
  ["😴","Dormir","Quiero dormir"],   ["👍","Sí","Sí"],                       ["👎","No","No"]
];

// 2) CARPETAS DE PALABRAS. n = nombre, i = emoji de la solapa, c = color, t = dibujos [emoji, palabra]
const C = [
  {n:"Quién", i:"👥", c:"#ffb703", t:[["🙋","yo"],["👉","vos"],["👨‍👩‍👧","nosotros"],["👩","mamá"],["👨","papá"],["👵","abuela"],["👴","abuelo"],["🧒","amigo"],["👩‍🏫","maestra"],["🧑‍⚕️","médico"]]},
  {n:"Hacer", i:"🏃", c:"#3ddc84", t:[["🤲","quiero"],["🚶","ir"],["🍴","comer"],["🥤","tomar"],["🎮","jugar"],["😴","dormir"],["👀","mirar"],["🎧","escuchar"],["🛁","bañarme"],["📖","leer"],["🎨","dibujar"],["🤗","abrazar"]]},
  {n:"Comida", i:"🍎", c:"#ff9f1c", t:[["💧","agua"],["🥛","leche"],["🧃","jugo"],["🍞","pan"],["🍎","manzana"],["🍌","banana"],["🍪","galletita"],["🍝","fideos"],["🍗","pollo"],["🍕","pizza"],["🍦","helado"],["🥪","sándwich"]]},
  {n:"Siento", i:"😊", c:"#4cc9f0", t:[["😊","feliz"],["😢","triste"],["😠","enojado"],["😨","miedo"],["🥱","cansado"],["🤒","enfermo"],["😣","dolor"],["😵","mareado"],["🥰","cariño"],["🤔","confundido"]]},
  {n:"Lugares y cosas", i:"🏠", c:"#b388ff", t:[["🏠","casa"],["🏫","escuela"],["🌳","plaza"],["🛒","súper"],["🏥","hospital"],["🚌","colectivo"],["🛏️","cama"],["🚽","baño"],["📱","celular"],["📺","tele"],["🧸","juguete"],["⚽","pelota"],["🎵","música"],["📚","libro"]]}
];

// Pictograma (ARASAAC) de cada carpeta. La clave es el nombre de la carpeta.
// Los números de los pictogramas están en pictos.js.
const CAT_AR = {"Quién":"_quien", "Hacer":"_hacer", "Comida":"_comida", "Siento":"_siento", "Lugares y cosas":"_lugares"};

// 3) JUEGOS. k = código interno, a = clave del pictograma
const GAMES = [
  {k:"bub",  e:"🫧", l:"Burbujas",  c:"#4cc9f0", a:"_burbujas"},
  {k:"find", e:"🔍", l:"¿Cuál es?", c:"#3ddc84", a:"_buscar"},
  {k:"mem",  e:"🃏", l:"Memoria",   c:"#ff8fab", a:"_memoria"},
  {k:"mus",  e:"🎹", l:"Música",    c:"#b388ff", a:"_musica"}
];

/* 4) FRASES PARA ARMAR ORACIONES EN 2 TOQUES
   ---------------------------------------------------------------------
   Cada "frase" (frame) es una plantilla de oración. La persona elige:
      toque 1 → el tipo de frase  (ej. "Ir a un lugar")
      toque 2 → la palabra        (ej. "plaza")
   y la app dice "Quiero ir a la plaza".

   Campos de cada frase:
      t      título que se ve en el botón del inicio
      ask    pregunta que aparece arriba al elegir
      ar / e pictograma y emoji de respaldo del botón
      c      color
      cat    nombre de la carpeta de la que salen las palabras
      only   (opcional) usar SOLO estas palabras de la carpeta
      skip   (opcional) NO usar estas palabras
      pre    comienzo de la oración ("Quiero", "Me siento"...)
      chip   [texto, pictograma, emoji] de la primera ficha de la tira
      say    (opcional) oraciones especiales cuando "pre + palabra" no suena bien
              ej: "baño" → "Quiero ir al baño" (hay que decir "al", no "a el") */
const FRAMES = [
  {t:"Comer o tomar", ask:"¿Qué querés comer o tomar?", ar:"_comida", e:"🍽️", c:"#ff9f1c", cat:"Comida",
   pre:"Quiero", chip:["Quiero", "quiero", "🤲"]},

  {t:"Hacer algo", ask:"¿Qué querés hacer?", ar:"_hacer", e:"🏃", c:"#3ddc84", cat:"Hacer", skip:["quiero", "ir"],
   pre:"Quiero", chip:["Quiero", "quiero", "🤲"]},

  {t:"Ir a un lugar", ask:"¿A dónde querés ir?", ar:"ir", e:"🚶", c:"#b388ff", cat:"Lugares y cosas",
   only:["casa", "escuela", "plaza", "súper", "hospital", "baño", "cama", "colectivo"],
   pre:"Quiero ir", chip:["Quiero ir", "ir", "🚶"],
   say:{"casa":"Quiero ir a casa", "escuela":"Quiero ir a la escuela", "plaza":"Quiero ir a la plaza", "súper":"Quiero ir al súper",
        "hospital":"Quiero ir al hospital", "baño":"Quiero ir al baño", "cama":"Quiero ir a la cama", "colectivo":"Quiero ir en colectivo"}},

  {t:"Cómo me siento", ask:"¿Cómo te sentís?", ar:"_siento", e:"😊", c:"#4cc9f0", cat:"Siento",
   pre:"Me siento", chip:["Me siento", "_siento", "😊"],
   say:{"miedo":"Tengo miedo", "dolor":"Me duele", "cariño":"Quiero cariño"}},

  {t:"Estar con alguien", ask:"¿Con quién querés estar?", ar:"_quien", e:"👥", c:"#ffb703", cat:"Quién",
   only:["mamá", "papá", "abuela", "abuelo", "amigo", "maestra", "médico"],
   pre:"Quiero estar con", chip:["Quiero estar con", "_quien", "👥"],
   say:{"abuela":"Quiero estar con la abuela", "abuelo":"Quiero estar con el abuelo", "amigo":"Quiero estar con mi amigo",
        "maestra":"Quiero estar con la maestra", "médico":"Quiero ver al médico"}},

  {t:"Pedir una cosa", ask:"¿Qué cosa querés?", ar:"juguete", e:"🧸", c:"#ff7a8a", cat:"Lugares y cosas",
   skip:["casa", "escuela", "plaza", "súper", "hospital", "baño", "cama", "colectivo"],
   pre:"Quiero", chip:["Quiero", "quiero", "🤲"],
   say:{"tele":"Quiero ver la tele", "celular":"Quiero el celular", "libro":"Quiero un libro", "juguete":"Quiero mi juguete",
        "pelota":"Quiero la pelota", "música":"Quiero escuchar música"}},

  // Esta no es una plantilla: abre el modo libre ("Otras palabras") con la barra de frase.
  {k:"libre", t:"Otras palabras", ar:"_hablar", e:"🧩", c:"#ff5fa2"}
];
