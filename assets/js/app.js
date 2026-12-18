/* =========================================================
   Configurador de compra · Laptop HP
   Toda la lógica de precios está en funciones puras
   (calcular, cuotaMensual) para poder probarlas fácilmente.
   ========================================================= */

// ---- Datos de demostración ----
const PRECIO_BASE = 400000;
const MAX_UNIDADES = 10;
const ENVIO = { gratisDesde: 500000, costo: 4990 };
const IVA = 0.19; // los precios en Chile ya incluyen IVA
const CONTACTO = { whatsapp: "", email: "wilkenymontero01@gmail.com" }; // whatsapp: solo dígitos con código de país

const OPCIONES = {
  ram:   { titulo: "Memoria RAM",    items: [
    { id: "8",  nombre: "8 GB",  extra: 0 },
    { id: "16", nombre: "16 GB", extra: 80000 },
    { id: "32", nombre: "32 GB", extra: 180000 } ] },
  disco: { titulo: "Almacenamiento", items: [
    { id: "256",  nombre: "256 GB SSD", extra: 0 },
    { id: "512",  nombre: "512 GB SSD", extra: 60000 },
    { id: "1000", nombre: "1 TB SSD",   extra: 130000 } ] },
  gar:   { titulo: "Garantía",       items: [
    { id: "12", nombre: "12 meses",           extra: 0 },
    { id: "24", nombre: "24 meses extendida", extra: 39990 } ] },
};
const CUPONES = {
  KENY10:     { tipo: "pct",  valor: 10,    texto: "10% de descuento" },
  BIENVENIDA: { tipo: "fijo", valor: 25000, texto: "$25.000 de descuento" },
};
// Cuotas: tasa mensual (0 = sin interés)
const CUOTAS = [ { n: 1, tasa: 0 }, { n: 3, tasa: 0 }, { n: 6, tasa: 0.015 }, { n: 12, tasa: 0.019 } ];

// ---- Utilidades ----
const $ = (s) => document.querySelector(s);
const clp = new Intl.NumberFormat("es-CL");
const fmt = (n) => "$" + clp.format(Math.round(n));
const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- Estado (se guarda en el navegador) ----
const POR_DEFECTO = { ram: "8", disco: "256", gar: "12", qty: 1, cupon: "", cuotas: 1 };
let estado = { ...POR_DEFECTO };
try { Object.assign(estado, JSON.parse(localStorage.getItem("ct:estado")) || {}); } catch { /* sin datos guardados */ }
const guardar = () => { try { localStorage.setItem("ct:estado", JSON.stringify(estado)); } catch { /* ignorar */ } };

// ---- Lógica de precios ----
const extraDe = (grupo, id) => OPCIONES[grupo].items.find((i) => i.id === id)?.extra ?? 0;

export function calcular(e) {
  const unitario = PRECIO_BASE + extraDe("ram", e.ram) + extraDe("disco", e.disco) + extraDe("gar", e.gar);
  const subtotal = unitario * e.qty;
  const cup = CUPONES[e.cupon];
  const descuento = !cup ? 0 : cup.tipo === "pct" ? Math.round((subtotal * cup.valor) / 100) : Math.min(cup.valor, subtotal);
  const conDescuento = subtotal - descuento;
  const envio = conDescuento >= ENVIO.gratisDesde ? 0 : ENVIO.costo;
  const total = conDescuento + envio;
  const iva = total - total / (1 + IVA);
  return { unitario, subtotal, descuento, envio, total, iva, extras: unitario - PRECIO_BASE };
}

/** Cuota fija con interés compuesto mensual (fórmula francesa). */
export function cuotaMensual(total, n, tasa) {
  if (n === 1) return total;
  return tasa === 0 ? total / n : (total * tasa) / (1 - Math.pow(1 + tasa, -n));
}

// ---- Pintado ----
function pintarOpciones() {
  for (const [grupo, def] of Object.entries(OPCIONES)) {
    const cont = $(`#g-${grupo} .radios`);
    cont.innerHTML = "";
    def.items.forEach((it) => {
      const id = `${grupo}-${it.id}`;
      const l = document.createElement("label");
      l.className = "radio";
      l.innerHTML = `<input type="radio" name="${grupo}" id="${id}" value="${it.id}"><span class="r-n">${it.nombre}</span><span class="r-p">${it.extra ? "+" + fmt(it.extra) : "Incluida"}</span>`;
      l.querySelector("input").addEventListener("change", () => { estado[grupo] = it.id; actualizar(); });
      cont.append(l);
    });
  }
  const sel = $("#cuotas");
  CUOTAS.forEach((c) => sel.append(new Option(c.n === 1 ? "1 pago" : `${c.n} cuotas`, c.n)));
}

let totalMostrado = 0, rafId = 0;
function animarTotal(destino) {
  const out = $("#total"), desde = totalMostrado;
  cancelAnimationFrame(rafId);
  if (reducido || desde === destino) { out.textContent = clp.format(Math.round(destino)); totalMostrado = destino; return; }
  const ini = performance.now(), dur = 450;
  const paso = (t) => {
    const k = Math.min(1, (t - ini) / dur), e = 1 - Math.pow(1 - k, 3);
    totalMostrado = desde + (destino - desde) * e;
    out.textContent = clp.format(Math.round(totalMostrado));
    if (k < 1) rafId = requestAnimationFrame(paso);
  };
  rafId = requestAnimationFrame(paso);
}

function nombreDe(grupo) { return OPCIONES[grupo].items.find((i) => i.id === estado[grupo]).nombre; }

function actualizar() {
  const r = calcular(estado);
  // opciones marcadas
  for (const g of Object.keys(OPCIONES)) $(`#${g}-${estado[g]}`).checked = true;
  $("#cantidad").textContent = estado.qty;
  $("#menos").disabled = estado.qty <= 1;
  $("#mas").disabled = estado.qty >= MAX_UNIDADES;

  const l = [
    `<li><span>Laptop HP (precio base)</span><b>${fmt(PRECIO_BASE)}</b></li>`,
    `<li><span>RAM ${nombreDe("ram")} · ${nombreDe("disco")} · Garantía ${nombreDe("gar")}</span><b>${r.extras ? "+" + fmt(r.extras) : "Incluido"}</b></li>`,
    `<li><span>Precio por unidad × ${estado.qty}</span><b>${fmt(r.subtotal)}</b></li>`,
  ];
  if (r.descuento) l.push(`<li class="desc"><span>Cupón ${estado.cupon}</span><b>−${fmt(r.descuento)}</b></li>`);
  l.push(`<li><span>Envío ${r.envio ? "" : "<em>gratis desde " + fmt(ENVIO.gratisDesde) + "</em>"}</span><b>${r.envio ? fmt(r.envio) : "$0"}</b></li>`);
  $("#lineas").innerHTML = l.join("");

  animarTotal(r.total);
  $("#iva").textContent = `Incluye IVA (19%) por ${fmt(r.iva)}`;

  const c = CUOTAS.find((x) => x.n === Number(estado.cuotas)) || CUOTAS[0];
  $("#cuotas").value = c.n;
  const q = cuotaMensual(r.total, c.n, c.tasa);
  $("#cuota-txt").textContent = c.n === 1 ? "Pago único, sin recargos."
    : c.tasa === 0 ? `${c.n} cuotas de ${fmt(q)} sin interés.`
    : `${c.n} cuotas de ${fmt(q)} (interés ${String(c.tasa * 100).replace(".", ",")}% mensual · total ${fmt(q * c.n)}).`;

  const texto = textoResumen(r, c, q);
  $("#reservar").href = CONTACTO.whatsapp
    ? `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(texto)}`
    : `mailto:${CONTACTO.email}?subject=${encodeURIComponent("Reserva Laptop HP")}&body=${encodeURIComponent(texto)}`;
  guardar();
}

function textoResumen(r, c, q) {
  return [
    "Hola, quiero reservar:",
    `• Laptop HP × ${estado.qty}`,
    `• RAM ${nombreDe("ram")}, ${nombreDe("disco")}, garantía ${nombreDe("gar")}`,
    estado.cupon && r.descuento ? `• Cupón ${estado.cupon}: −${fmt(r.descuento)}` : null,
    `• Envío: ${r.envio ? fmt(r.envio) : "gratis"}`,
    `• TOTAL: ${fmt(r.total)} (IVA incluido)`,
    c.n > 1 ? `• Pago en ${c.n} cuotas de ${fmt(q)}` : "• Pago único",
  ].filter(Boolean).join("\n");
}

// ---- Eventos ----
$("#menos").addEventListener("click", () => { estado.qty = Math.max(1, estado.qty - 1); actualizar(); });
$("#mas").addEventListener("click", () => { estado.qty = Math.min(MAX_UNIDADES, estado.qty + 1); actualizar(); });
$("#cuotas").addEventListener("change", (e) => { estado.cuotas = Number(e.target.value); actualizar(); });

$("#form-cupon").addEventListener("submit", (e) => {
  e.preventDefault();
  const codigo = $("#cupon").value.trim().toUpperCase(), msg = $("#msg-cupon");
  if (!codigo) { msg.textContent = "Escribe un código."; msg.className = "mal"; return; }
  if (!CUPONES[codigo]) { msg.textContent = "Ese cupón no existe."; msg.className = "mal"; return; }
  estado.cupon = codigo;
  msg.textContent = `Cupón aplicado: ${CUPONES[codigo].texto}.`; msg.className = "ok";
  actualizar();
});
$("#cupon").addEventListener("input", () => { $("#msg-cupon").textContent = ""; });

$("#copiar").addEventListener("click", async (e) => {
  const r = calcular(estado), c = CUOTAS.find((x) => x.n === Number(estado.cuotas)) || CUOTAS[0];
  const txt = textoResumen(r, c, cuotaMensual(r.total, c.n, c.tasa));
  try { await navigator.clipboard.writeText(txt); } catch { /* sin permiso */ }
  const b = e.currentTarget; b.textContent = "¡Copiado!"; setTimeout(() => (b.textContent = "Copiar resumen"), 1500);
});

$("#reset").addEventListener("click", () => {
  estado = { ...POR_DEFECTO }; $("#cupon").value = ""; $("#msg-cupon").textContent = ""; actualizar();
});

// ---- Arranque ----
$("#base").textContent = fmt(PRECIO_BASE);
pintarOpciones();
if (estado.cupon && !CUPONES[estado.cupon]) estado.cupon = "";
if (estado.cupon) { $("#cupon").value = estado.cupon; $("#msg-cupon").textContent = `Cupón aplicado: ${CUPONES[estado.cupon].texto}.`; $("#msg-cupon").className = "ok"; }
totalMostrado = calcular(estado).total;
actualizar();
