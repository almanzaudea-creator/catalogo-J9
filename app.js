/* =========================================================
   J9 · app.js
   ========================================================= */

/* =========================================================
   CONFIGURACIÓN EDITABLE
   Cambia aquí el número de WhatsApp y los textos de campaña
   sin tocar el resto del código.
   ========================================================= */
const CONFIG = {
  // Número de WhatsApp del almacén, formato internacional SIN "+" ni espacios.
  // Ejemplo Colombia: 57 + número a 10 dígitos.
  whatsappNumero: "573000000000",

  // Mensaje genérico que abre el botón flotante y el botón de la barra superior.
  mensajeGenerico: "Hola, tengo cupo aprobado de Somos EPM y quiero recibir asesoría para comprar en J9.",

  // Textos del hero. Puedes rotar estas opciones según la campaña del momento.
  heroTitulo: 'Tu cupo con <span>Somos EPM</span> ya está aprobado',
  heroSubtitulo: 'Elige tu electrodoméstico o tu tecnología en el catálogo y cómpralo hoy mismo por WhatsApp, sin filas y sin vueltas. Ofertas sujetas a disponibilidad.'
};

// Etiquetas legibles para cada slug de categoría usado en productos.json / productos.js
const CATEGORIAS = {
  combos: "Combos tecnología para el hogar",
  tv: "Televisores",
  optica: "Visión óptica",
  celulares: "Celulares",
  tecnologia: "Tecnología",
  computo: "Cómputo",
  consolas: "Consolas y videojuegos",
  sonido: "Sonido",
  electrodomesticos: "Electrodomésticos",
  electromenores: "Electromenores",
  ventilacion: "Ventilación",
  belleza: "Belleza",
  ferreteria: "Ferretería",
  muebles: "Muebles",
  movilidad: "Movilidad eléctrica y energía sostenible"
};

// Mapa de promoción -> clase de badge visual
const CLASE_BADGE = {
  "Oferta": "badge--oferta",
  "Nuevo": "badge--nuevo",
  "Últimas unidades": "badge--ultimas",
  "Cupo aprobado": "badge--cupo",
  "Lo más buscado": "badge--buscado"
};

let PRODUCTOS = [];
let categoriaActiva = "todas";

/* ---------- Carga de productos ----------
   Intenta leer productos.json (funciona al publicar en cualquier
   hosting real, como GitHub Pages o Netlify). Si falla -por
   ejemplo al abrir el HTML con doble clic, donde el navegador
   bloquea fetch() en archivos locales- usa el respaldo embebido
   en productos.js (PRODUCTOS_FALLBACK). */
async function cargarProductos(){
  try{
    const resp = await fetch("productos.json");
    if(!resp.ok) throw new Error("No se pudo leer productos.json");
    PRODUCTOS = await resp.json();
  }catch(err){
    PRODUCTOS = (typeof PRODUCTOS_FALLBACK !== "undefined") ? PRODUCTOS_FALLBACK : [];
  }
  iniciarApp();
}

function formatoPrecio(valor){
  return "$" + Number(valor).toLocaleString("es-CO");
}

function enlaceWhatsapp(mensaje){
  return `https://wa.me/${CONFIG.whatsappNumero}?text=${encodeURIComponent(mensaje)}`;
}

/* ---------- Construcción de tarjetas ---------- */
function crearTarjeta(producto){
  const badgeClase = CLASE_BADGE[producto.promocion] || "badge--nuevo";
  const badgeHTML = producto.promocion
    ? `<span class="badge ${badgeClase}">${producto.promocion}</span>`
    : "";

  const mensaje = producto.whatsappMensaje ||
    `Hola, soy cliente con cupo aprobado de Somos EPM y quiero este producto: ${producto.nombre}`;

  return `
    <article class="tarjeta-producto" data-id="${producto.id}">
      <div class="tarjeta-producto__media">
        <img src="${producto.imagen}" alt="${producto.nombre}" loading="lazy">
        ${badgeHTML}
      </div>
      <div class="tarjeta-producto__cuerpo">
        <span class="tarjeta-producto__marca">${producto.marca}</span>
        <h3 class="tarjeta-producto__nombre">${producto.nombre}</h3>
        <span class="tarjeta-producto__precio">${formatoPrecio(producto.precio)}</span>
        ${producto.stockMensaje ? `<span class="tarjeta-producto__stock">${producto.stockMensaje}</span>` : ""}
        <div class="tarjeta-producto__cta">
          <a class="btn btn--whats btn--block" href="${enlaceWhatsapp(mensaje)}" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.85.5 3.58 1.38 5.08L2 22l5.2-1.48a9.9 9.9 0 0 0 4.85 1.27h.01c5.46 0 9.9-4.45 9.9-9.9C21.97 6.45 17.52 2 12.04 2zm0 18.1h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.09.88.83-3.02-.2-.31a8.18 8.18 0 1 1 6.95 3.78zm4.49-6.13c-.25-.12-1.46-.72-1.69-.8-.23-.08-.4-.12-.56.12-.17.25-.64.8-.78.96-.15.17-.29.18-.54.06-.25-.12-1.06-.39-2.01-1.24-.74-.66-1.24-1.47-1.39-1.72-.15-.25-.02-.39.11-.52.12-.12.27-.31.41-.46.14-.16.18-.27.27-.45.09-.18.05-.33-.02-.46-.08-.12-.6-1.44-.82-1.97-.22-.52-.44-.45-.6-.46-.16-.01-.34-.01-.52-.01-.18 0-.46.06-.71.33-.25.27-.95.93-.95 2.26 0 1.33.97 2.62 1.1 2.8.14.18 1.91 2.92 4.63 3.98 2.72 1.06 2.72.71 3.21.66.49-.05 1.46-.6 1.66-1.18.2-.58.2-1.08.14-1.18-.06-.1-.23-.16-.48-.28z"/></svg>
            Comprar por WhatsApp
          </a>
        </div>
      </div>
    </article>
  `;
}

/* ---------- Render de secciones ---------- */
function renderCategorias(){
  const contenedor = document.getElementById("lista-categorias");
  const slugs = Object.keys(CATEGORIAS);
  let html = `<button class="chip-categoria activo" data-cat="todas">Todas</button>`;
  html += slugs.map(slug => `<button class="chip-categoria" data-cat="${slug}">${CATEGORIAS[slug]}</button>`).join("");
  contenedor.innerHTML = html;

  contenedor.querySelectorAll(".chip-categoria").forEach(btn => {
    btn.addEventListener("click", () => {
      categoriaActiva = btn.dataset.cat;
      document.getElementById("filtro-categoria").value = categoriaActiva;
      contenedor.querySelectorAll(".chip-categoria").forEach(b => b.classList.toggle("activo", b === btn));
      renderCatalogo();
      document.getElementById("catalogo").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function renderFiltroSelect(){
  const select = document.getElementById("filtro-categoria");
  Object.keys(CATEGORIAS).forEach(slug => {
    const opt = document.createElement("option");
    opt.value = slug;
    opt.textContent = CATEGORIAS[slug];
    select.appendChild(opt);
  });
  select.addEventListener("change", () => {
    categoriaActiva = select.value;
    document.querySelectorAll(".chip-categoria").forEach(b => b.classList.toggle("activo", b.dataset.cat === categoriaActiva));
    renderCatalogo();
  });
}

function renderCarrusel(idContenedor, lista){
  const contenedor = document.getElementById(idContenedor);
  contenedor.innerHTML = lista.map(crearTarjeta).join("") || `<p class="sin-resultados">Sin productos por ahora.</p>`;
}

function renderCatalogo(){
  const texto = document.getElementById("buscador").value.trim().toLowerCase();
  const contenedor = document.getElementById("contenedor-catalogo");

  let filtrados = PRODUCTOS.filter(p => {
    const coincideTexto = p.nombre.toLowerCase().includes(texto) || p.marca.toLowerCase().includes(texto);
    const coincideCategoria = categoriaActiva === "todas" || p.categoria === categoriaActiva;
    return coincideTexto && coincideCategoria;
  });

  if(filtrados.length === 0){
    contenedor.innerHTML = `<p class="sin-resultados">No encontramos productos con ese criterio. Intenta otra palabra o categoría.</p>`;
    return;
  }

  if(categoriaActiva !== "todas"){
    contenedor.innerHTML = `<div class="cuadricula-productos">${filtrados.map(crearTarjeta).join("")}</div>`;
    return;
  }

  // Vista "todas": agrupado por categoría, en el orden definido en CATEGORIAS
  let html = "";
  Object.keys(CATEGORIAS).forEach(slug => {
    const productosCategoria = filtrados.filter(p => p.categoria === slug);
    if(productosCategoria.length === 0) return;
    html += `
      <div class="grupo-categoria">
        <h3 class="grupo-categoria__titulo">${CATEGORIAS[slug]}</h3>
        <div class="cuadricula-productos">${productosCategoria.map(crearTarjeta).join("")}</div>
      </div>
    `;
  });
  contenedor.innerHTML = html;
}

/* ---------- WhatsApp: enlaces fijos ---------- */
function configurarEnlacesWhatsapp(){
  const enlace = enlaceWhatsapp(CONFIG.mensajeGenerico);
  ["wa-barra", "wa-hero", "wa-flotante"].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.href = enlace;
  });
}

/* ---------- Textos de campaña ---------- */
function aplicarTextosCampania(){
  const tituloEl = document.getElementById("hero-titulo");
  const subtEl = document.getElementById("hero-subtitulo");
  if(tituloEl) tituloEl.innerHTML = CONFIG.heroTitulo;
  if(subtEl) subtEl.textContent = CONFIG.heroSubtitulo;
}

/* ---------- FAQ acordeón ---------- */
function configurarFAQ(){
  document.querySelectorAll(".faq__item").forEach(item => {
    const pregunta = item.querySelector(".faq__pregunta");
    const respuesta = item.querySelector(".faq__respuesta");
    pregunta.addEventListener("click", () => {
      const abierto = item.getAttribute("data-abierto") === "true";
      document.querySelectorAll(".faq__item").forEach(i => {
        i.setAttribute("data-abierto", "false");
        i.querySelector(".faq__respuesta").style.maxHeight = null;
      });
      if(!abierto){
        item.setAttribute("data-abierto", "true");
        respuesta.style.maxHeight = respuesta.scrollHeight + "px";
      }
    });
  });
}

/* ---------- Buscador ---------- */
function configurarBuscador(){
  document.getElementById("buscador").addEventListener("input", renderCatalogo);
}

/* ---------- Arranque ---------- */
function iniciarApp(){
  configurarEnlacesWhatsapp();
  aplicarTextosCampania();
  renderCategorias();
  renderFiltroSelect();
  renderCarrusel("carrusel-ofertas", PRODUCTOS.filter(p => p.promocion === "Oferta" || p.promocion === "Últimas unidades"));
  renderCarrusel("carrusel-buscados", PRODUCTOS.filter(p => p.promocion === "Lo más buscado" || p.destacado));
  renderCatalogo();
  configurarBuscador();
  configurarFAQ();
}

document.addEventListener("DOMContentLoaded", cargarProductos);
