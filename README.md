# 🧮 Calculando el Total

Configurador de compra de una laptop: elige memoria, almacenamiento y garantía, aplica un cupón y mira el total con IVA, envío y cuotas, actualizado al instante.

👉 **Ver en vivo:** https://wilkenymontero01-hash.github.io/CalculandoTotal/

## ✨ Qué incluye

- Opciones con **precio adicional** (RAM, almacenamiento y garantía) y cantidad de 1 a 10 unidades.
- Total animado con desglose: precio por unidad, descuento, envío (gratis desde $500.000) e **IVA incluido** (19%).
- **Cupones**: `KENY10` (10%) y `BIENVENIDA` ($25.000), con validación y mensajes.
- Simulador de **cuotas** (1 y 3 sin interés; 6 y 12 con interés mensual) con la fórmula de cuota fija.
- Botón para reservar por mensaje y para copiar el resumen.
- La configuración se guarda en el navegador; diseño responsive y accesible (grupos de opciones con `fieldset`).

## 🛠️ Tecnologías

HTML5 · CSS3 (`:has()`, grid) · JavaScript (módulos ES, funciones puras `calcular` y `cuotaMensual`, `Intl.NumberFormat`)

Sin frameworks ni dependencias externas: se abre directamente desde GitHub Pages.

## 📂 Estructura

```text
index.html
assets/
├── css/style.css
├── js/app.js
└── img/laptop.webp
```

## ▶️ Probarlo en tu computador

Como usa módulos de JavaScript, ábrelo con un servidor local (no con doble click):

```bash
python3 -m http.server 8000
# luego entra a http://localhost:8000
```

## 📝 Notas

- Precios, cupones y cuotas son de demostración.
- Para recibir las reservas por WhatsApp, escribe tu número (solo dígitos, con código de país) en `CONTACTO.whatsapp` dentro de `assets/js/app.js`.

## 👩‍💻 Autora

**Wilkeny Montero** · [GitHub](https://github.com/wilkenymontero01-hash) · [LinkedIn](https://www.linkedin.com/in/wilkeny-montero-per%C3%A9z-9281b6388)
