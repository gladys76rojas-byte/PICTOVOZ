/* =====================================================================
   utilidades.js  —  HERRAMIENTAS CHICAS QUE USA TODO EL RESTO
   ===================================================================== */

// Atajos para buscar elementos en el HTML.
//   $("#id")   → un elemento      $$(".clase") → lista de elementos
const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// Guardado en el dispositivo (localStorage). Todo se guarda como texto JSON.
// Está envuelto en try/catch porque en modo privado el navegador puede negarse a guardar.
const store = {
  get(clave, porDefecto){
    try{ const v = localStorage.getItem(clave); return v ? JSON.parse(v) : porDefecto }
    catch(e){ return porDefecto }
  },
  set(clave, valor){
    try{ localStorage.setItem(clave, JSON.stringify(valor)); return true }
    catch(e){ return false }       // false = no había espacio o no se pudo
  }
};

// Mezcla una lista al azar (algoritmo de Fisher-Yates) sin modificar la original.
const shuffle = lista => {
  lista = [...lista];
  for(let i = lista.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
};

// Texto en minúsculas (para comparar palabras sin importar mayúsculas).
const lc = s => String(s || "").toLowerCase();

// Cartelito que aparece arriba unos segundos ("Guardado", "El archivo no sirve"...).
function toast(mensaje){
  const t = $("#toast");
  t.textContent = mensaje;
  t.classList.add("show");
  clearTimeout(toast.h);
  toast.h = setTimeout(() => t.classList.remove("show"), 2400);
}

// Vibración corta del celular al tocar (si el dispositivo lo permite).
const buzz = () => { try{ navigator.vibrate && navigator.vibrate(15) }catch(e){} };

/* ---------- Normalizar datos ----------
   Los datos pueden venir de tres lugares: los de fábrica (listas cortas),
   los guardados en el dispositivo y una copia de seguridad. Estas funciones
   los dejan siempre con la misma forma, así el resto del código no se rompe. */

// Un dibujo: acepta [emoji, palabra, frase] (de fábrica) o un objeto (guardado).
const ni = x => Array.isArray(x)
  ? {e:x[0] || "", l:x[1] || "", p:x[2] || "", img:""}
  : {e:x.e || "", l:x.l || "", p:x.p || "", img:x.img || ""};

// Una carpeta completa, con valores por defecto si falta algo.
const nc = c => ({n:c.n, i:c.i || "📁", c:c.c || "#4cc9f0", t:(c.t || []).map(ni)});

// ¿Es una lista de carpetas válida? (para no cargar un archivo roto)
const validC = d => Array.isArray(d) && d.length > 0 && d.every(c => c && c.n && Array.isArray(c.t));

// Datos de fábrica ya normalizados.
const defData = () => ({q:Q.map(ni), c:C.map(nc)});
