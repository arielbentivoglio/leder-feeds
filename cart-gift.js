/*!
 * LEDER — Carrito - Regalo (runtime)
 * Generado/publicado por carrito_regalo_panel.py — NO editar a mano, lo pisa
 * cada guardado del panel.
 * Generado: 2026-12-14 14:10:43
 *
 * Agrega solo un producto de regalo al carrito cuando se cumple la regla
 * (monto minimo y/o producto/categoria disparador), lo bloquea (sin cantidad
 * ni "Eliminar"), lo saca si la regla deja de cumplirse, muestra la barra
 * "Te faltan $X para tu regalo" en el carrito y el aviso en la ficha.
 *
 * El descuento del regalo lo cobra una promocion nativa de Tiendanube
 * (Cross selling al 100% y/o Descuento en el carrito). Este script solo
 * maneja el carrito y la parte visual.
 */
(function () {
  "use strict";

  var CFG = /*__GWP_CFG__*/ {"modo": "live", "reglas": [{"id": "regalo-billetera-carteras", "nombre": "Regalo billetera carteras", "activo": true, "store": "ar", "condicion": {"monto": 199990.0, "productos": [], "productos_categoria": ["319890288", "319895933", "319897275", "319902928", "319904933", "319912346", "319930347", "320282097", "320288985", "320331517", "320345940", "332638161", "332638630", "332895587", "332901751", "332937607", "332951062", "335390023", "335391966", "335395058", "335395192", "335397609", "335403649", "335434887", "335437775", "335438930", "335439748", "335439932", "335440139", "335664053", "335664629", "335664938", "335671275", "335673756", "335674508", "335676359", "335677170", "335701489", "335702811", "335704937", "335705330", "336089743", "336090341", "336090632", "336090987", "336091257", "336092688", "336092826", "336095338", "336096954", "336097612", "336098650", "336098841", "336100609", "336101159", "336102653", "336116294", "336117035", "336117319", "336117938", "336118220", "336121881", "336121963", "336134171", "336135674", "336139291", "336139382", "336139450", "336139518", "336139578", "344786138", "344798902", "353406225", "353419130", "353419390", "353420319", "353441989", "353442312", "353608555", "353608794", "353621686", "353621721", "353622622", "353623338"], "handles": ["carteras-de-cuero"], "logica": "y"}, "regalos": [{"product_id": 354073893, "nombre": "Billetera De Cuero Vacuno - Astor", "imagen": "https://acdn-us.mitiendanube.com/stores/006/872/288/products/product_2_2026-07-06-90b6fbd8135f9e4ba217833551266582-1024-1024.webp", "url": "https://lederhd.com/productos/billetera-de-cuero-vacuno-modelo-astor-zf8i5/", "precio": 64990.0, "variantes": [{"id": 1554321472, "valores": ["Suela"], "label": "Suela", "disponible": true, "precio": 64990.0, "imagen": "https://acdn-us.mitiendanube.com/stores/006/872/288/products/product_3_2026-07-06-e090d22579a85b185017833551266919-1024-1024.webp"}, {"id": 1554321471, "valores": ["Habano"], "label": "Habano", "disponible": true, "precio": 64990.0, "imagen": "https://acdn-us.mitiendanube.com/stores/006/872/288/products/product_2_2026-07-06-90b6fbd8135f9e4ba217833551266582-1024-1024.webp"}, {"id": 1554321473, "valores": ["Negro"], "label": "Negro", "disponible": true, "precio": 64990.0, "imagen": "https://acdn-us.mitiendanube.com/stores/006/872/288/products/product_1_2026-07-06-4-9644492482c43b210417833551272839-1024-1024.webp"}, {"id": 1554321468, "valores": ["Azul"], "label": "Azul", "disponible": true, "precio": 64990.0, "imagen": "https://acdn-us.mitiendanube.com/stores/006/872/288/products/product_1_2026-07-06-5-35bcd43ad10273216f17833551267758-1024-1024.webp"}], "sin_stock": false, "nombre_corto": ""}], "elegir_variante": true, "verificar": true, "promo_nombre": "Regalo Billetera con cierre", "textos": {"falta": "¡Te faltan {monto} para tu regalo!", "logrado": "¡Tu regalo ya está en el carrito!", "pendiente": "¡Te ganaste {regalo}! Elegí cuál querés:", "agregando": "¡Ganaste un regalo! Agregándolo al carrito…", "toast": "¡Tu regalo fue agregado!", "etiqueta": "Regalo", "gratis": "¡Gratis!", "elegi": "Elegí:", "pdp_producto": "Comprando este producto te llevás de regalo {regalo} - 1 por compra", "pdp_monto": "En compras desde {umbral} te llevás de regalo {regalo}", "pdp_alcanza": "Sumando este producto te llevás de regalo {regalo}", "pdp_logrado": "Ya tenés tu regalo: {regalo}", "pdp_etiqueta": "Incluye regalo"}, "colores": {"acento": "#1a1a1a", "barra": "#2e9e5b", "fondo": "#f6f6f4"}, "pdp": {"mostrar": "disparadores", "anchor": "", "position": "prepend", "etiqueta_foto": true, "tira_barra": true}, "barra": true}]} /*__END_CFG__*/;

  var MODAL = "#modal-cart";
  var LIST = ".js-ajax-cart-list";
  var ITEM = ".js-cart-item";
  var LS_KEY = "ldr_gwp_v1";
  var DEBUG = false;

  // ─── Utilidades ───────────────────────────────────────────────────────────
  function log() {
    if (!DEBUG && !esPrueba()) return;
    try { console.log.apply(console, ["[cart-gift]"].concat([].slice.call(arguments))); } catch (e) {}
  }

  function esPrueba() {
    try { return sessionStorage.getItem("ldr_test") === "1"; } catch (e) { return false; }
  }

  function habilitado() {
    try {
      var qs = location.search || "";
      if (/[?&]ldr_test=1\b/.test(qs)) sessionStorage.setItem("ldr_test", "1");
      if (/[?&]ldr_test=0\b/.test(qs)) sessionStorage.removeItem("ldr_test");
    } catch (e) {}
    if (CFG.modo === "live") return true;
    return esPrueba();
  }

  function store() {
    return location.hostname.indexOf("leder.cl") !== -1 ? "cl" : "ar";
  }

  function esc(s) {
    var d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }

  function cur() { return (window.LS && window.LS.currency) || {}; }

  function fmt(n) {
    var c = cur();
    var th = c.thousands_separator || ".", dc = c.cents_separator || ",", sym = c.display_short || "$";
    n = Math.max(0, Math.round(n * 100) / 100);
    var ent = Math.floor(n), cents = Math.round((n - ent) * 100);
    var s = String(ent).replace(/\B(?=(\d{3})+(?!\d))/g, th);
    if (cents > 0) s += dc + (cents < 10 ? "0" : "") + cents;
    return sym + s;
  }

  function parseMonto(txt) {
    if (!txt) return null;
    var c = cur();
    var th = c.thousands_separator || ".", dc = c.cents_separator || ",";
    var m = String(txt).replace(/ /g, " ").match(/[\d.,]+/);
    if (!m) return null;
    var limpio = m[0].split(th).join("");
    if (dc) limpio = limpio.replace(dc, ".");
    var n = parseFloat(limpio);
    return isNaN(n) ? null : n;
  }

  function plantilla(txt, datos) {
    return esc(txt || "").replace(/\{(\w+)\}/g, function (_, k) {
      return datos[k] != null ? "<b>" + esc(datos[k]) + "</b>" : "";
    });
  }

  function cargarEstado() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function guardarEstado(st) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(st)); } catch (e) {}
  }
  var ESTADO = cargarEstado(); // { reglaId: {pid, vid, item, regalo, ts} , "_elegido": {reglaId: indiceRegalo} }

  function reglasActivas() {
    var s = store();
    return (CFG.reglas || []).filter(function (r) {
      return r.activo && r.store === s && (r.regalos || []).length;
    });
  }

  // ─── Lectura del carrito (DOM del drawer, unica fuente que se actualiza) ──
  function modal() { return document.querySelector(MODAL); }

  function lineas() {
    var m = modal();
    if (!m) return [];
    var out = [];
    var els = m.querySelectorAll(LIST + " " + ITEM);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var ds = el.getAttribute("data-store") || "";
      var pm = ds.match(/cart-item-(\d+)/);
      var a = el.querySelector('a[href*="variant="]');
      var vm = a ? (a.getAttribute("href") || "").match(/[?&]variant=(\d+)/) : null;
      var q = el.querySelector(".js-cart-quantity-input");
      var sub = el.querySelector(".js-cart-item-subtotal");
      var lab = el.querySelector(".js-cart-item-promotion-label");
      var labTxt = "";
      if (lab && lab.style.display !== "none" && getComputedStyle(lab).display !== "none") {
        labTxt = (lab.textContent || "").replace(/\s+/g, " ").trim();
      }
      out.push({
        el: el,
        item: String(el.getAttribute("data-item-id") || ""),
        pid: pm ? pm[1] : "",
        vid: vm ? vm[1] : "",
        qty: q ? (parseInt(q.value, 10) || 1) : 1,
        total: sub ? (parseMonto(sub.textContent) || 0) : 0,
        promo: labTxt
      });
    }
    return out;
  }

  function subtotalCarrito() {
    var m = modal();
    if (!m) return null;
    var el = m.querySelector(".js-cart-subtotal");
    if (el) {
      var n = parseMonto(el.textContent);
      if (n != null) return n;
    }
    var t = (m.textContent || "").match(/Subtotal[^$]*\$\s*([\d.,]+)/i);
    return t ? parseMonto(t[1]) : null;
  }

  // ─── Reglas ───────────────────────────────────────────────────────────────
  function esRegaloTrackeado(linea) {
    for (var k in ESTADO) {
      if (k.charAt(0) === "_") continue;
      var t = ESTADO[k];
      if (t && t.item && t.item === linea.item) return true;
    }
    return false;
  }

  function disparadores(r) {
    var c = r.condicion || {};
    return (c.productos || []).concat(c.productos_categoria || []).map(String);
  }

  function evaluar(r, ls, sub) {
    var c = r.condicion || {};
    var normales = ls.filter(function (l) { return !esRegaloTrackeado(l); });
    var totalRegalos = ls.filter(esRegaloTrackeado).reduce(function (a, l) { return a + l.total; }, 0);
    var base = sub == null ? null : Math.max(0, sub - totalRegalos);
    var res = { base: base, monto: null, prod: null, ok: false, falta: 0, vacio: !normales.length };
    var conds = [];
    if (c.monto > 0) {
      res.monto = base != null && base >= c.monto;
      res.falta = base != null ? Math.max(0, c.monto - base) : c.monto;
      conds.push(res.monto);
    }
    var disp = disparadores(r);
    if (disp.length) {
      res.prod = normales.some(function (l) { return disp.indexOf(l.pid) !== -1; });
      conds.push(res.prod);
    }
    if (!conds.length || res.vacio) { res.ok = false; return res; }
    res.ok = c.logica === "o" ? conds.some(Boolean) : conds.every(Boolean);
    return res;
  }

  function regaloElegido(r) {
    var el = (ESTADO._elegido || {})[r.id];
    var idx = typeof el === "number" ? el : 0;
    var regs = r.regalos || [];
    if (idx < 0 || idx >= regs.length) idx = 0;
    return { idx: idx, regalo: regs[idx] };
  }

  function variantesDisponibles(regalo) {
    return (regalo.variantes || []).filter(function (v) { return v.disponible !== false; });
  }

  // Prefiere la ultima variante que eligio el cliente para este regalo
  function varianteInicial(regalo, excluir, rid) {
    var vs = variantesDisponibles(regalo).filter(function (v) { return (excluir || []).indexOf(String(v.id)) === -1; });
    var pref = ((ESTADO._var || {})[rid + ":" + regalo.product_id]) || "";
    var elegida = vs.filter(function (v) { return String(v.id) === String(pref); })[0];
    return elegida || vs[0] || null;
  }

  // ─── Acciones sobre el carrito (funciones nativas del theme) ──────────────
  var OCUPADO = false;
  var INTENTOS = {}; // reglaId -> [timestamps] para cortar loops
  var FALLIDOS = {}; // vid -> true (sin stock al agregar)

  function puedeIntentar(rid) {
    var ahora = Date.now();
    var l = (INTENTOS[rid] || []).filter(function (t) { return ahora - t < 60000; });
    INTENTOS[rid] = l;
    return l.length < 3;
  }

  // Libera el candado. Cada accion lo libera apenas termina (linea agregada
  // o quitada) y ademas hay un tope por si el theme no responde.
  var _tope = null;
  function liberar() {
    clearTimeout(_tope);
    OCUPADO = false;
    programar();
  }
  function liberarLuego(ms) {
    clearTimeout(_tope);
    _tope = setTimeout(liberar, ms || 4000);
  }

  // Clicks del cliente (variante / otro regalo) mientras el script esta
  // ocupado: se ejecutan apenas se libera, no se pierden.
  function cuandoLibre(fn, intentos) {
    intentos = intentos === undefined ? 40 : intentos;
    if (!OCUPADO) { fn(); return; }
    if (intentos <= 0) return;
    setTimeout(function () { cuandoLibre(fn, intentos - 1); }, 200);
  }

  // ─── Cross selling nativo: oferta de un solo uso ─────────────────────────
  // Tiendanube solo descuenta el producto sugerido si se agrega con el
  // cross_selling_promotion_id que manda en la respuesta de "agregar al
  // carrito" del disparador (es la oferta que muestra en su pop-up). El id
  // cambia en cada agregado del disparador y se consume al usarlo: no sirve
  // para quitar y volver a agregar (probado en vivo 02-dic-2026).
  var OFERTA_TTL = 2 * 24 * 3600 * 1000;

  function ofertaDe(pid) {
    var o = (ESTADO._ofertas || {})[String(pid)];
    if (!o || Date.now() - o.ts > OFERTA_TTL) return null;
    return o.id;
  }

  function guardarOferta(pid, id) {
    ESTADO._ofertas = ESTADO._ofertas || {};
    ESTADO._ofertas[String(pid)] = { id: String(id), ts: Date.now() };
    guardarEstado(ESTADO);
  }

  function edadOferta(pid) {
    var o = (ESTADO._ofertas || {})[String(pid)];
    return o ? Date.now() - o.ts : Infinity;
  }

  function consumirOferta(pid) {
    if (ESTADO._ofertas && ESTADO._ofertas[String(pid)]) {
      delete ESTADO._ofertas[String(pid)];
      guardarEstado(ESTADO);
    }
  }

  function capturarOfertas(html) {
    var out = [];
    if (!html) return out;
    var re = /js-cross-selling-container[\s\S]*?data-promotion-id="(\d+)"[\s\S]*?data-product-id="(\d+)"/g;
    var m;
    while ((m = re.exec(String(html))) !== null) {
      guardarOferta(m[2], m[1]);
      out.push(m[2]);
    }
    return out;
  }

  function esRegaloDeRegla(pid) {
    return reglasActivas().some(function (r) {
      return (r.regalos || []).some(function (g) { return String(g.product_id) === String(pid); });
    });
  }

  // El pop-up nativo de cross selling ofreceria el mismo regalo que este
  // script ya agrega solo: se cierra y se abre el carrito como siempre.
  function suprimirPopupCross(pids, intentos) {
    intentos = intentos === undefined ? 30 : intentos;
    var pop = document.getElementById("js-cross-selling-modal");
    var visible = pop && pop.classList.contains("modal-show");
    var nuestro = visible && pids.some(function (pid) {
      return pop.querySelector('.js-cross-selling-container[data-product-id="' + pid + '"]');
    });
    if (!nuestro) {
      if (intentos > 0) setTimeout(function () { suprimirPopupCross(pids, intentos - 1); }, 50);
      return;
    }
    var cerrar = pop.querySelector(".js-modal-close-private");
    if (cerrar) cerrar.click();
    setTimeout(function () {
      var m = modal();
      // Se abre el carrito sea cual sea el modo del theme (AR "show_cart",
      // CL "show_notification"): ahi se elige el regalo. Solo pasa cuando el
      // pop-up traia NUESTRO regalo; el resto de los agregados queda nativo.
      if (m && !drawerVisible()) {
        var btns = document.querySelectorAll('[data-target="#modal-cart"]');
        for (var i = 0; i < btns.length; i++) {
          if (btns[i].offsetParent !== null) { btns[i].click(); break; }
        }
      }
      programar();
    }, 250);
  }

  function engancharTheme() {
    if (!window.LS || typeof LS.updateCartEnhanced !== "function" || LS.updateCartEnhanced.__ldrGwp) return;
    var orig = LS.updateCartEnhanced;
    var envuelta = function () {
      var pids = [];
      try { pids = capturarOfertas(arguments[5]); } catch (e) {}
      var res = orig.apply(this, arguments);
      var nuestros = pids.filter(esRegaloDeRegla);
      if (nuestros.length) suprimirPopupCross(nuestros);
      return res;
    };
    envuelta.__ldrGwp = true;
    LS.updateCartEnhanced = envuelta;
  }

  function agregar(r, regalo, variante, oferta) {
    if (!window.LS || typeof LS.addToCartEnhanced !== "function") return;
    if (!puedeIntentar(r.id)) { log("demasiados intentos, pausa", r.id); return; }
    INTENTOS[r.id].push(Date.now());
    OCUPADO = true;
    var f = document.createElement("form");
    f.action = "/comprar/";
    f.method = "post";
    f.style.display = "none";
    f.className = "ldr-gwp-form";
    var html = '<input type="hidden" name="add_to_cart" value="' + esc(regalo.product_id) + '">';
    if (oferta) html += '<input type="hidden" name="cross_selling_promotion_id" value="' + esc(oferta) + '">';
    (variante.valores || []).forEach(function (val, i) {
      html += '<input type="hidden" name="variation[' + i + ']" value="' + esc(val) + '">';
    });
    html += '<input type="hidden" name="quantity" value="1">';
    html += '<input type="submit" class="js-addtocart" value="+" style="display:none">';
    f.innerHTML = html;
    document.body.appendChild(f);
    ESTADO[r.id] = { pid: String(regalo.product_id), vid: String(variante.id), item: "", ts: Date.now(), pendiente: true };
    guardarEstado(ESTADO);
    log("agregando regalo", regalo.nombre, variante.label);
    var abierto = drawerVisible();
    // 6to argumento de addToCartEnhanced -> 3ro de updateCartEnhanced: si es
    // una funcion, el theme la llama en vez de abrir el drawer.
    var noAbrir = function () {};
    try {
      var p = LS.addToCartEnhanced(f, null, null, null, undefined, abierto ? undefined : noAbrir, function () {
        log("no se pudo agregar (stock u oferta vencida)", variante.id);
        if (oferta) consumirOferta(regalo.product_id);
        else FALLIDOS[String(variante.id)] = true;
        delete ESTADO[r.id];
        guardarEstado(ESTADO);
      });
      if (p && p.then) p.then(function () {
        if (oferta) consumirOferta(regalo.product_id);
        avisoAgregado(r, regalo);
        setTimeout(liberar, 300);
      });
    } catch (e) {
      log("error agregando", e);
      delete ESTADO[r.id];
      guardarEstado(ESTADO);
    }
    setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 8000);
    liberarLuego(5000);
  }

  function quitar(r, linea, motivo) {
    if (!window.LS || typeof LS.removeItem !== "function") return;
    OCUPADO = true;
    log("quitando regalo", motivo || "");
    try { LS.removeItem(parseInt(linea.item, 10), true); } catch (e) { log("error quitando", e); }
    delete ESTADO[r.id];
    guardarEstado(ESTADO);
    liberarLuego(5000);
    esperarSinLinea(linea.item, 30, function () { setTimeout(liberar, 200); });
  }

  function drawerVisible() {
    var m = modal();
    if (!m) return false;
    var cs = getComputedStyle(m);
    return cs.display !== "none" && cs.visibility !== "hidden" && m.getBoundingClientRect().width > 0;
  }

  // ─── Verificacion de que Tiendanube realmente descuenta el regalo ─────────
  // Senal: la etiqueta de promo nativa en la linea del regalo, o el nombre de
  // la promo en el bloque de totales. Si tras ~6s no aparece, se saca el
  // regalo (nunca se le cobra al cliente un "regalo").
  function descuentoAplicado(r, linea) {
    if (linea.promo) return true;
    if (linea.total <= 0.01) return true;
    // Cross selling: Tiendanube no pone etiqueta en la linea, agrega en los
    // totales "Descuento en <nombre del producto>: -$X".
    var m0 = modal();
    var promos = m0 ? m0.querySelectorAll(".promotions-wrapper, .js-total-promotions") : [];
    var regalo = (r.regalos || []).filter(function (g) { return String(g.product_id) === linea.pid; })[0];
    var nom = regalo ? String(regalo.nombre || "").toLowerCase().trim() : "";
    for (var i = 0; i < promos.length; i++) {
      var tx = (promos[i].textContent || "").replace(/\s+/g, " ").toLowerCase();
      if (nom && tx.indexOf(nom) !== -1) return true;
    }
    var nombre = (r.promo_nombre || "").toLowerCase().trim();
    if (nombre) {
      var m = modal();
      var txt = m ? (m.textContent || "").toLowerCase() : "";
      if (txt.indexOf(nombre) !== -1) return true;
    }
    return false;
  }

  // Regla con disparador -> la cobra un Cross selling (necesita la oferta).
  // Excepcion: "cualquiera" y se cumplio solo por monto -> Descuento en el
  // carrito, sin oferta.
  function necesitaOferta(r, ev) {
    if (!disparadores(r).length && !((r.condicion || {}).handles || []).length) return false;
    if ((r.condicion || {}).logica === "o" && ev.monto === true && !ev.prod) return false;
    return true;
  }

  function preEleccion(r, regalo, oferta) {
    return !!oferta && r.elegir_variante && variantesDisponibles(regalo).length > 1;
  }

  // ─── Render principal ─────────────────────────────────────────────────────
  var timer = null;
  function programar() {
    clearTimeout(timer);
    timer = setTimeout(procesar, 250);
  }

  function procesar() {
    var m = modal();
    if (!m) return;
    var ls = lineas();
    var sub = subtotalCarrito();
    var reglas = reglasActivas();
    var barras = [];

    reglas.forEach(function (r) {
      var ev = evaluar(r, ls, sub);
      var t = ESTADO[r.id];
      var linea = null;
      if (t) {
        linea = ls.filter(function (l) {
          return (t.item && l.item === t.item) || (!t.item && l.pid === t.pid && l.vid === t.vid);
        })[0] || null;
        if (linea && !t.item) { t.item = linea.item; t.pendiente = false; guardarEstado(ESTADO); }
        if (!linea && !t.pendiente) { delete ESTADO[r.id]; guardarEstado(ESTADO); t = null; }
        if (!linea && t && t.pendiente && Date.now() - t.ts > 8000) { delete ESTADO[r.id]; guardarEstado(ESTADO); t = null; }
      }

      if (!OCUPADO) {
        var el = regaloElegido(r);
        if (ev.ok && !linea && !(t && t.pendiente) && !r._sinPromo) {
          // Si el cliente ya tiene el producto regalo comprado aparte (otra
          // linea, no trackeada), no se agrega otro ni se toca su linea.
          var sueltas = ls.filter(function (l) { return !esRegaloTrackeado(l) && l.pid === String(el.regalo.product_id); });
          if (sueltas.length === 1 && sueltas[0].qty === 1) {
            // Linea del regalo sin registro (ej. se borro el localStorage):
            // se adopta como regalo en vez de agregar otra.
            ESTADO[r.id] = { pid: sueltas[0].pid, vid: sueltas[0].vid, item: sueltas[0].item, ts: Date.now() };
            guardarEstado(ESTADO);
            linea = sueltas[0];
          } else if (!sueltas.length) {
            var oferta = ofertaDe(el.regalo.product_id);
            if (necesitaOferta(r, ev) && !oferta) {
              // Sin oferta de cross selling Tiendanube no lo descuenta: no se
              // agrega (pasa si el disparador se sumo antes de este script).
              ev.sinOferta = true;
            } else if (preEleccion(r, el.regalo, oferta) && drawerVisible()) {
              // El cliente elige la variante en la barra antes de agregarlo
              // (la oferta de cross selling no se puede reusar para cambiarla).
              // Si cierra el carrito sin elegir, se agrega la primera.
              ev.pendiente = true;
            } else if (preEleccion(r, el.regalo, oferta) && edadOferta(el.regalo.product_id) < 2500) {
              // Recien agregado el disparador: el carrito se esta abriendo.
              ev.pendiente = true;
              setTimeout(programar, 600);
            } else {
              var excl = Object.keys(FALLIDOS);
              var v = varianteInicial(el.regalo, excl, r.id);
              if (v) agregar(r, el.regalo, v, oferta);
            }
          }
        } else if (!ev.ok && linea) {
          quitar(r, linea, "la regla ya no se cumple");
        } else if (linea && r.verificar) {
          if (descuentoAplicado(r, linea)) {
            t.verif = 0;
          } else if (Date.now() - (t.ts || 0) > 6000) {
            t.verif = (t.verif || 0) + 1;
            if (t.verif >= 2) {
              console.warn("[cart-gift] Tiendanube no esta descontando el regalo de la regla '" + r.nombre + "'. Revisar la promo nativa (Descuentos > Promociones). Se saca el regalo.");
              if (esPrueba()) avisoPrueba("Tiendanube no descontó el regalo de \"" + r.nombre + "\": falta la promo nativa o está mal configurada. Se sacó el regalo.");
              r._sinPromo = true;
              quitar(r, linea, "sin promo");
            } else {
              setTimeout(programar, 1500);
            }
          } else {
            setTimeout(programar, 2000);
          }
        }
      }

      if (OCUPADO && ev.ok && !linea && necesitaOferta(r, ev) && !ofertaDe(regaloElegido(r).regalo.product_id) && !(t && t.pendiente)) ev.sinOferta = true;
      if (linea) decorarLinea(r, linea);
      barras.push({ r: r, ev: ev, enCarrito: !!linea, linea: linea });
    });

    renderBarra(barras, ls);
    actualizarPdp(ls, sub);
  }

  // Aviso visible solo en modo prueba (?ldr_test=1), para no tener que abrir
  // la consola cuando algo no anda.
  function avisoPrueba(txt) {
    var d = document.createElement("div");
    d.className = "ldr-gwp-testmsg";
    d.textContent = "[Prueba regalo] " + txt;
    d.setAttribute("style", "position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:10060;background:#3a2a0d;color:#f5d28a;border:1px solid #6b4c12;border-radius:8px;padding:10px 14px;font:13px/1.4 system-ui,sans-serif;max-width:92vw;box-shadow:0 6px 24px rgba(0,0,0,.25)");
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 9000);
  }

  // ─── Linea del regalo: bloqueada + badge + selector de variante ──────────
  function decorarLinea(r, linea) {
    var el = linea.el;
    el.classList.add("ldr-gwp-line");
    var info = el.querySelector(".cart-item-name-container") || el.querySelector(".cart-item-info-container");
    if (!info) return;
    var regalo = null;
    (r.regalos || []).forEach(function (g) { if (String(g.product_id) === linea.pid) regalo = g; });
    if (!el.querySelector(".ldr-gwp-tag")) {
      var tag = document.createElement("div");
      tag.className = "ldr-gwp-tag";
      tag.innerHTML = '<span class="ldr-gwp-badge">' + esc((r.textos || {}).etiqueta || "Regalo") + "</span>" +
        '<span class="ldr-gwp-free">' + esc((r.textos || {}).gratis || "¡Gratis!") + "</span>";
      info.appendChild(tag);
    }
    var qty = el.querySelector(".cart-item-quantity");
    if (qty && !el.querySelector(".ldr-gwp-qty")) {
      var q = document.createElement("div");
      q.className = "ldr-gwp-qty";
      q.textContent = "x1";
      qty.parentNode.insertBefore(q, qty);
    }
    // Con Cross selling la variante se elige antes de agregarlo (en la barra):
    // la oferta no se puede reusar para cambiarla despues.
    if (r.elegir_variante && regalo && !disparadores(r).length) {
      var vs = variantesDisponibles(regalo);
      var chips = el.querySelector(".ldr-gwp-vars");
      if (vs.length > 1) {
        if (!chips || chips.getAttribute("data-vid") !== linea.vid) {
          if (chips) chips.parentNode.removeChild(chips);
          chips = document.createElement("div");
          chips.className = "ldr-gwp-vars";
          chips.setAttribute("data-vid", linea.vid);
          chips.innerHTML = '<span class="ldr-gwp-vars-t">' + esc((r.textos || {}).elegi || "Elegí:") + "</span>" +
            vs.map(function (v) {
              return '<button type="button" class="ldr-gwp-var' + (String(v.id) === linea.vid ? " is-sel" : "") +
                '" data-vid="' + esc(v.id) + '">' + esc(v.label) + "</button>";
            }).join("");
          info.appendChild(chips);
          chips.addEventListener("click", function (ev) {
            var b = ev.target.closest ? ev.target.closest(".ldr-gwp-var") : null;
            if (!b) return;
            ev.preventDefault();
            ev.stopPropagation();
            var vid = b.getAttribute("data-vid");
            if (vid === linea.vid) return;
            b.classList.add("is-sel");
            cuandoLibre(function () { cambiarVariante(r, regalo, vid); });
          });
        }
      }
    }
  }

  function cambiarVariante(r, regalo, vid) {
    var v = (regalo.variantes || []).filter(function (x) { return String(x.id) === String(vid); })[0];
    if (!v) return;
    var t = ESTADO[r.id];
    var linea = t && t.item ? lineas().filter(function (l) { return l.item === t.item; })[0] : null;
    if (!linea) return;
    if (linea.vid === String(vid)) return;
    ESTADO._var = ESTADO._var || {};
    ESTADO._var[r.id + ":" + regalo.product_id] = String(v.id);
    OCUPADO = true;
    try { LS.removeItem(parseInt(linea.item, 10), true); } catch (e) {}
    delete ESTADO[r.id];
    guardarEstado(ESTADO);
    esperarSinLinea(linea.item, 30, function () {
      OCUPADO = false;
      agregar(r, regalo, v);
    });
  }

  function esperarSinLinea(item, intentos, cb) {
    var sigue = lineas().some(function (l) { return l.item === item; });
    if (!sigue || intentos <= 0) { cb(); return; }
    setTimeout(function () { esperarSinLinea(item, intentos - 1, cb); }, 150);
  }

  function elegirYAgregar(r, vid) {
    var reg = regaloElegido(r).regalo;
    var v = (reg.variantes || []).filter(function (x) { return String(x.id) === String(vid); })[0];
    if (!v) return;
    var t = ESTADO[r.id];
    if (t && (t.item || t.pendiente)) return; // ya se agrego
    ESTADO._var = ESTADO._var || {};
    ESTADO._var[r.id + ":" + reg.product_id] = String(v.id);
    agregar(r, reg, v, ofertaDe(reg.product_id));
  }

  function cambiarRegalo(r, idx) {
    ESTADO._elegido = ESTADO._elegido || {};
    ESTADO._elegido[r.id] = idx;
    guardarEstado(ESTADO);
    var t = ESTADO[r.id];
    if (!t || !t.item) { programar(); return; }
    var linea = lineas().filter(function (l) { return l.item === t.item; })[0];
    if (!linea) { programar(); return; }
    OCUPADO = true;
    try { LS.removeItem(parseInt(linea.item, 10), true); } catch (e) {}
    delete ESTADO[r.id];
    guardarEstado(ESTADO);
    esperarSinLinea(linea.item, 30, function () { OCUPADO = false; programar(); });
  }

  // ─── Barra de progreso en el drawer ───────────────────────────────────────
  var BAR_ID = "ldr-gwp-bar";

  function renderBarra(items, ls) {
    var m = modal();
    var list = m ? m.querySelector(LIST) : null;
    var actual = document.getElementById(BAR_ID);
    var visibles = items.filter(function (x) {
      if (x.ev.vacio) return false;
      if (x.r.barra === false) return false;
      // Tiendanube no descuenta el regalo (promo nativa sin cargar o mal
      // configurada): no se promete nada en el carrito.
      if (x.r._sinPromo) return false;
      if (x.ev.ok && x.ev.sinOferta && !x.enCarrito) return false;
      // Monto alcanzado pero falta el producto disparador ("las dos"): no hay
      // nada que mostrar ("Te faltan $0" no tiene sentido).
      if (!x.ev.ok && !(x.ev.falta > 0)) return false;
      // "Las dos" con disparadores y ningun disparador en el carrito: aunque
      // falte monto, sin el producto/categoria el regalo no llega nunca (ej.
      // un almohadon solo no tiene que mostrar "Te faltan $X").
      if (!x.ev.ok && x.ev.prod === false && (x.r.condicion || {}).logica !== "o") return false;
      // reglas solo por producto: la barra aparece cuando el regalo ya esta
      if (!(x.r.condicion || {}).monto && !x.enCarrito && !x.ev.pendiente) return false;
      return true;
    });
    if (!list || !visibles.length) {
      if (actual) actual.parentNode.removeChild(actual);
      return;
    }
    var html = visibles.map(function (x) { return barraHtml(x); }).join("");
    if (!actual) {
      actual = document.createElement("div");
      actual.id = BAR_ID;
      actual.className = "ldr-gwp-bar-wrap";
      actual.addEventListener("click", function (ev) {
        var pk = ev.target.closest ? ev.target.closest(".ldr-gwp-pick") : null;
        if (pk) {
          ev.preventDefault();
          ev.stopPropagation();
          pk.classList.add("is-sel");
          var rp = reglasActivas().filter(function (x) { return x.id === pk.getAttribute("data-rid"); })[0];
          if (rp) cuandoLibre(function () { elegirYAgregar(rp, pk.getAttribute("data-vid")); });
          return;
        }
        var b = ev.target.closest ? ev.target.closest(".ldr-gwp-opt") : null;
        if (!b) return;
        ev.preventDefault();
        var rid = b.getAttribute("data-rid");
        var idx = parseInt(b.getAttribute("data-idx"), 10);
        var r = reglasActivas().filter(function (x) { return x.id === rid; })[0];
        if (r && regaloElegido(r).idx !== idx) cuandoLibre(function () { cambiarRegalo(r, idx); });
      });
    }
    if (actual.getAttribute("data-html") !== html) {
      actual.innerHTML = html;
      actual.setAttribute("data-html", html);
    }
    if (actual.previousElementSibling !== list || actual.parentNode !== list.parentNode) {
      list.parentNode.insertBefore(actual, list.nextSibling);
    }
  }

  function barraHtml(x) {
    var r = x.r, ev = x.ev, tx = r.textos || {}, col = r.colores || {};
    var el = regaloElegido(r);
    var reg = el.regalo;
    var monto = (r.condicion || {}).monto || 0;
    var img = reg.imagen;
    if (x.linea) {
      var vv = (reg.variantes || []).filter(function (v) { return String(v.id) === x.linea.vid; })[0];
      if (vv && vv.imagen) img = vv.imagen;
    }
    var pct = monto > 0 && ev.base != null ? Math.min(100, Math.round(ev.base / monto * 100)) : 100;
    var logrado = ev.ok;
    var texto;
    var elegir = "";
    if (logrado && x.enCarrito) texto = plantilla(tx.logrado || "¡Tu regalo ya está en el carrito!", { regalo: reg.nombre });
    else if (logrado && ev.pendiente) {
      texto = plantilla(tx.pendiente || "¡Te ganaste {regalo}! Elegí cuál querés:", { regalo: reg.nombre });
      elegir = '<div class="ldr-gwp-vars ldr-gwp-pick-wrap">' + variantesDisponibles(reg).map(function (v) {
        return '<button type="button" class="ldr-gwp-var ldr-gwp-pick" data-rid="' + esc(r.id) + '" data-vid="' + esc(v.id) + '">' + esc(v.label) + "</button>";
      }).join("") + "</div>";
    }
    else if (logrado) texto = plantilla(tx.agregando || "¡Ganaste un regalo! Agregándolo al carrito…", { regalo: reg.nombre });
    else texto = plantilla(tx.falta || "¡Te faltan {monto} para tu regalo!", { monto: fmt(ev.falta), regalo: reg.nombre });
    var opciones = "";
    if ((r.regalos || []).length > 1) {
      opciones = '<div class="ldr-gwp-opts">' + r.regalos.map(function (g, i) {
        return '<button type="button" class="ldr-gwp-opt' + (i === el.idx ? " is-sel" : "") + '" data-rid="' + esc(r.id) + '" data-idx="' + i + '" title="' + esc(g.nombre) + '">' +
          (g.imagen ? '<img src="' + esc(g.imagen) + '" alt="" loading="lazy">' : "") +
          '<span>' + esc(g.nombre_corto || g.nombre) + "</span></button>";
      }).join("") + "</div>";
    }
    return (
      '<div class="ldr-gwp-bar' + (logrado ? " is-ok" : "") + '" style="--gwp-ac:' + esc(col.acento || "#1a1a1a") + ";--gwp-bar:" + esc(col.barra || "#2e9e5b") + ";--gwp-bg:" + esc(col.fondo || "#f6f6f4") + '">' +
        '<div class="ldr-gwp-bar-row">' +
          (img ? '<img class="ldr-gwp-thumb" src="' + esc(img) + '" alt="" loading="lazy">' : '<span class="ldr-gwp-ico">&#127873;</span>') +
          '<div class="ldr-gwp-bar-body">' +
            '<div class="ldr-gwp-bar-txt">' + texto + "</div>" +
            (monto > 0 ? '<div class="ldr-gwp-track"><div class="ldr-gwp-fill" style="width:' + pct + '%"></div></div>' : "") +
            '<div class="ldr-gwp-bar-name">' + esc(reg.nombre) + "</div>" +
            elegir +
          "</div>" +
        "</div>" +
        opciones +
      "</div>"
    );
  }

  // ─── Aviso cuando se agrega el regalo ─────────────────────────────────────
  function avisoAgregado(r, regalo) {
    var bar = document.getElementById(BAR_ID);
    if (drawerVisible()) {
      if (bar) {
        bar.classList.remove("ldr-gwp-flash");
        void bar.offsetWidth;
        bar.classList.add("ldr-gwp-flash");
      }
      return;
    }
    var t = document.createElement("div");
    t.className = "ldr-gwp-toast";
    t.innerHTML = (regalo.imagen ? '<img src="' + esc(regalo.imagen) + '" alt="">' : "") +
      "<div><b>" + esc((r.textos || {}).toast || "¡Tu regalo fue agregado!") + "</b><span>" + esc(regalo.nombre) + "</span></div>";
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add("is-in"); }, 20);
    setTimeout(function () { t.classList.remove("is-in"); }, 3600);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 4200);
  }

  // ─── Ficha de producto ────────────────────────────────────────────────────
  function productoActual() {
    try { return String((window.LS.product || {}).id || ""); } catch (e) { return ""; }
  }

  function breadcrumbHandles() {
    var out = [];
    var links = document.querySelectorAll('.breadcrumbs a, [class*="breadcrumb"] a');
    for (var i = 0; i < links.length; i++) {
      var path = (links[i].getAttribute("href") || "").replace(/^https?:\/\/[^\/]+/, "");
      path.split("/").forEach(function (seg) { if (seg) out.push(seg.toLowerCase()); });
    }
    return out;
  }

  function esDisparador(r, pid) {
    if (disparadores(r).indexOf(pid) !== -1) return true;
    var hs = (r.condicion || {}).handles || [];
    if (!hs.length) return false;
    var bc = breadcrumbHandles();
    return hs.some(function (h) { return bc.indexOf(h) !== -1; });
  }

  function precioVarianteActual() {
    var vs = (window.LS && window.LS.variants) || [];
    if (!vs.length) return 0;
    var f = document.getElementById("product_form");
    var opts = [];
    if (f) {
      var sels = f.querySelectorAll("select.js-variation-option");
      for (var i = 0; i < sels.length; i++) {
        var mm = (sels[i].name || "").match(/variation\[(\d+)\]/);
        if (mm) opts[parseInt(mm[1], 10)] = sels[i].value;
      }
    }
    for (var j = 0; j < vs.length; j++) {
      var v = vs[j], ok = true;
      for (var k = 0; k < 3; k++) {
        if (opts[k] != null && v["option" + k] != null && String(v["option" + k]) !== String(opts[k])) { ok = false; break; }
      }
      if (ok) return v.price_number || 0;
    }
    return vs[0].price_number || 0;
  }

  function pdpRegla() {
    if (!window.LS || LS.template !== "product") return null;
    var pid = productoActual();
    if (!pid) return null;
    var cands = reglasActivas().filter(function (r) {
      var p = r.pdp || {};
      if (r._sinPromo) return false;
      if (p.mostrar === "no") return false;
      if ((r.regalos || []).some(function (g) { return String(g.product_id) === pid; })) return false;
      if (esDisparador(r, pid)) return true;
      return p.mostrar === "todas" && (r.condicion || {}).monto > 0;
    });
    // el disparador (producto/categoria) le gana al aviso general por monto
    cands.sort(function (a, b) { return (esDisparador(b, pid) ? 1 : 0) - (esDisparador(a, pid) ? 1 : 0); });
    return cands[0] || null;
  }

  var PDP_ID = "ldr-gwp-pdp";

  // ─── Ficha en mobile: etiqueta sobre la foto + tira sobre la barra fija ───
  var TAG_ID = "ldr-gwp-photo-tag";
  var STRIP_ID = "ldr-gwp-strip";
  var MQ_MOBILE = window.matchMedia ? window.matchMedia("(max-width: 767px)") : null;
  function esMobile() { return !!(MQ_MOBILE && MQ_MOBILE.matches); }

  function quitarId(id) {
    var e = document.getElementById(id);
    if (e && e.parentNode) e.parentNode.removeChild(e);
  }

  function extrasPdp(r, texto, reg, disparador) {
    var p = (r && r.pdp) || {};
    var col = (r && r.colores) || {};
    var vars = "--gwp-ac:" + (col.acento || "#1a1a1a") + ";--gwp-bar:" + (col.barra || "#2e9e5b") + ";--gwp-bg:" + (col.fondo || "#f6f6f4");
    // Etiqueta "Incluye regalo" sobre la galeria (solo productos disparadores)
    if (r && esMobile() && p.etiqueta_foto !== false && disparador) {
      var gal = document.querySelector("#single-product .product-images-slider") || document.querySelector(".product-images-slider");
      var tag = document.getElementById(TAG_ID);
      if (gal) {
        if (!tag) {
          tag = document.createElement("button");
          tag.type = "button";
          tag.id = TAG_ID;
          tag.className = "ldr-gwp-photo-tag";
          tag.addEventListener("click", function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            var aviso = document.getElementById(PDP_ID);
            if (aviso && aviso.scrollIntoView) aviso.scrollIntoView({ behavior: "smooth", block: "center" });
          });
        }
        tag.setAttribute("style", vars);
        var th = '<span aria-hidden="true">&#127873;</span>' + esc((r.textos || {}).pdp_etiqueta || "Incluye regalo");
        if (tag.getAttribute("data-html") !== th) { tag.innerHTML = th; tag.setAttribute("data-html", th); }
        if (tag.parentNode !== gal) gal.appendChild(tag);
      }
    } else quitarId(TAG_ID);
    // Tira arriba de la barra fija "Agregar al carrito" (modulo Boton fijo)
    var barra = document.querySelector(".ldr-satc");
    if (r && esMobile() && p.tira_barra !== false && barra && texto) {
      var st = document.getElementById(STRIP_ID);
      if (!st) {
        st = document.createElement("div");
        st.id = STRIP_ID;
        st.className = "ldr-gwp-strip";
      }
      st.setAttribute("style", vars);
      var sh = (reg.imagen ? '<img src="' + esc(reg.imagen) + '" alt="" loading="lazy">' : "") +
        '<span class="ldr-gwp-strip-txt">' + texto + '</span><span aria-hidden="true">&#127873;</span>';
      if (st.getAttribute("data-html") !== sh) { st.innerHTML = sh; st.setAttribute("data-html", sh); }
      if (st.parentNode !== barra || barra.firstElementChild !== st) barra.insertBefore(st, barra.firstChild);
    } else quitarId(STRIP_ID);
  }

  // La barra fija la crea otro script (pdp-sticky-atc.js), a veces despues de
  // este: se espera y se vuelve a poner la tira si esa barra se re-dibuja.
  var _barraObs = null;
  function vigilarBarraFija(intentos) {
    intentos = intentos === undefined ? 40 : intentos;
    var barra = document.querySelector(".ldr-satc");
    if (!barra) {
      if (intentos > 0) setTimeout(function () { vigilarBarraFija(intentos - 1); }, 250);
      return;
    }
    if (_barraObs) return;
    _barraObs = new MutationObserver(function () {
      var f0 = barra.firstElementChild;
      if (!document.getElementById(STRIP_ID) || !f0 || f0.id !== STRIP_ID) actualizarPdp();
    });
    _barraObs.observe(barra, { childList: true });
    actualizarPdp();
  }

  function actualizarPdp(ls, sub) {
    var r = pdpRegla();
    var el = document.getElementById(PDP_ID);
    if (!r) { if (el) el.parentNode.removeChild(el); extrasPdp(null); return; }
    var pid = productoActual();
    var c = r.condicion || {}, tx = r.textos || {}, col = r.colores || {};
    var reg = regaloElegido(r).regalo;
    var ev = evaluar(r, ls || lineas(), sub == null ? subtotalCarrito() : sub);
    var disparador = esDisparador(r, pid);
    var texto;
    if (disparador && !(c.monto > 0 && c.logica !== "o")) {
      texto = plantilla(tx.pdp_producto || "Comprando este producto te llevás de regalo {regalo}", { regalo: reg.nombre });
    } else if (c.monto > 0) {
      var base = ev.base || 0;
      var conEste = base + precioVarianteActual();
      if (ev.ok) texto = plantilla(tx.pdp_logrado || "Ya tenés tu regalo: {regalo}", { regalo: reg.nombre });
      // Disparador que solo ya alcanza el monto (ej. una cartera de $199.990
      // con umbral $199.990): es "comprando este producto", no "sumando".
      else if (disparador && precioVarianteActual() >= c.monto)
        texto = plantilla(tx.pdp_producto || "Comprando este producto te llevás de regalo {regalo}", { regalo: reg.nombre });
      else if (conEste >= c.monto) texto = plantilla(tx.pdp_alcanza || "Sumando este producto te llevás de regalo {regalo}", { regalo: reg.nombre });
      else texto = plantilla(tx.pdp_monto || "En compras desde {umbral} te llevás de regalo {regalo}", { umbral: fmt(c.monto), regalo: reg.nombre, monto: fmt(c.monto - conEste) });
    } else {
      extrasPdp(null);
      return;
    }
    extrasPdp(r, texto, reg, disparador);
    var html = (reg.imagen ? '<img class="ldr-gwp-pdp-img" src="' + esc(reg.imagen) + '" alt="" loading="lazy">' : '<span class="ldr-gwp-ico">&#127873;</span>') +
      '<div class="ldr-gwp-pdp-txt">' + texto + "</div>";
    if (!el) {
      el = document.createElement("div");
      el.id = PDP_ID;
      el.className = "ldr-gwp-pdp";
    }
    el.setAttribute("style", "--gwp-ac:" + (col.acento || "#1a1a1a") + ";--gwp-bg:" + (col.fondo || "#f6f6f4"));
    if (el.getAttribute("data-html") !== html) {
      el.innerHTML = html;
      el.setAttribute("data-html", html);
    }
    if (!el.parentNode) insertarPdp(el, r);
  }

  function insertarPdp(el, r, intentos) {
    intentos = intentos === undefined ? 40 : intentos;
    var p = r.pdp || {};
    var anchor = p.anchor ? document.querySelector(p.anchor) : null;
    var pos = p.position || "prepend";
    if (!anchor) {
      var f = document.getElementById("product_form");
      if (f) {
        // Default: adentro del formulario, despues del aviso de envio (si esta)
        var envio = f.querySelector("#ldr-envio-pdp");
        if (envio) { anchor = envio; pos = "after"; }
        else { anchor = f; pos = "prepend"; }
      }
    }
    if (!anchor) {
      if (intentos > 0) setTimeout(function () { insertarPdp(el, r, intentos - 1); }, 150);
      return;
    }
    if (pos === "before") anchor.parentNode.insertBefore(el, anchor);
    else if (pos === "after") anchor.parentNode.insertBefore(el, anchor.nextSibling);
    else if (pos === "append") anchor.appendChild(el);
    else anchor.insertBefore(el, anchor.firstChild);
  }

  // ─── Estilos ──────────────────────────────────────────────────────────────
  function estilos() {
    if (document.getElementById("ldr-gwp-style")) return;
    var css =
      /* linea del regalo bloqueada */
      ".ldr-gwp-line .cart-item-delete,.ldr-gwp-line .cart-item-quantity{display:none!important}" +
      ".ldr-gwp-line .cart-item-totals-container{align-items:center}" +
      ".ldr-gwp-qty{font-size:13px;opacity:.7;align-self:center;padding:0 8px}" +
      ".ldr-gwp-tag{display:flex;align-items:center;gap:6px;margin-top:6px;flex-wrap:wrap}" +
      ".ldr-gwp-badge{font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:#1a1a1a;color:#fff;border-radius:3px;padding:2px 7px}" +
      ".ldr-gwp-free{font-size:12px;font-weight:600;color:#2e9e5b}" +
      ".ldr-gwp-vars{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin-top:8px}" +
      ".ldr-gwp-vars-t{font-size:12px;opacity:.7;margin-right:2px}" +
      ".ldr-gwp-var{font:inherit;font-size:11px;line-height:1;border:1px solid #cfcfcf;background:#fff;color:#1a1a1a;border-radius:14px;padding:5px 9px;cursor:pointer}" +
      ".ldr-gwp-var.is-sel{border-color:#1a1a1a;background:#1a1a1a;color:#fff;cursor:default}" +
      /* barra en el drawer */
      ".ldr-gwp-bar-wrap{margin:0 0 14px}" +
      ".ldr-gwp-bar{background:var(--gwp-bg);border-radius:8px;padding:10px 12px;margin-top:8px;transition:box-shadow .3s}" +
      ".ldr-gwp-bar-row{display:flex;align-items:center;gap:10px}" +
      ".ldr-gwp-thumb{width:40px;height:40px;object-fit:cover;border-radius:6px;background:#fff;flex:0 0 40px;border:1px solid rgba(0,0,0,.06)}" +
      ".ldr-gwp-ico{font-size:22px;flex:0 0 auto;line-height:1}" +
      ".ldr-gwp-bar-body{flex:1;min-width:0}" +
      ".ldr-gwp-bar-txt{font-size:13px;line-height:1.35;color:var(--gwp-ac)}" +
      ".ldr-gwp-bar-txt b{font-weight:700}" +
      ".ldr-gwp-track{height:5px;border-radius:5px;background:rgba(0,0,0,.08);overflow:hidden;margin-top:6px}" +
      ".ldr-gwp-fill{height:100%;background:var(--gwp-bar);border-radius:5px;transition:width .4s ease}" +
      ".ldr-gwp-bar-name{font-size:11px;opacity:.6;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".ldr-gwp-bar.is-ok .ldr-gwp-bar-txt{color:var(--gwp-bar);font-weight:600}" +
      ".ldr-gwp-flash{box-shadow:0 0 0 2px var(--gwp-bar)}" +
      ".ldr-gwp-opts{display:flex;gap:6px;margin-top:8px;overflow-x:auto}" +
      ".ldr-gwp-opt{font:inherit;display:flex;align-items:center;gap:6px;border:1px solid #d8d8d8;background:#fff;border-radius:6px;padding:4px 8px 4px 4px;cursor:pointer;font-size:11px;color:#1a1a1a;flex:0 0 auto;max-width:170px}" +
      ".ldr-gwp-opt img{width:26px;height:26px;object-fit:cover;border-radius:4px}" +
      ".ldr-gwp-opt span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".ldr-gwp-opt.is-sel{border-color:var(--gwp-ac);box-shadow:inset 0 0 0 1px var(--gwp-ac)}" +
      /* aviso en la ficha */
      ".ldr-gwp-pdp{display:flex;align-items:center;gap:10px;background:var(--gwp-bg);border-radius:8px;padding:10px 12px;margin:0 0 12px;font-size:13px;line-height:1.4;color:var(--gwp-ac)}" +
      ".ldr-gwp-pdp-img{width:40px;height:40px;object-fit:cover;border-radius:6px;flex:0 0 40px;background:#fff}" +
      ".ldr-gwp-pdp-txt b{font-weight:700}" +
      ".ldr-gwp-photo-tag{position:absolute;left:12px;bottom:12px;z-index:3;display:inline-flex;align-items:center;gap:5px;font:inherit;font-size:12px;font-weight:600;line-height:1;color:var(--gwp-bar);background:#fff;border:1px solid var(--gwp-bar);border-radius:16px;padding:6px 11px;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.12)}" +
      ".ldr-gwp-strip{display:flex;align-items:center;gap:8px;padding:6px 14px;background:var(--gwp-bg);color:var(--gwp-ac);font-size:12px;line-height:1.3;border-bottom:1px solid rgba(0,0,0,.06)}" +
      ".ldr-gwp-strip img{width:26px;height:26px;object-fit:cover;border-radius:5px;flex:0 0 26px;background:#fff}" +
      ".ldr-gwp-strip-txt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}" +
      ".ldr-gwp-strip-txt b{font-weight:700}" +
      "@media (min-width:768px){.ldr-gwp-photo-tag,.ldr-gwp-strip{display:none!important}}" +
      /* toast */
      ".ldr-gwp-toast{position:fixed;left:16px;bottom:calc(16px + var(--ldr-satc-h, 0px));z-index:10050;display:flex;align-items:center;gap:10px;background:#fff;color:#1a1a1a;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.18);padding:10px 14px 10px 10px;max-width:calc(100vw - 96px);font-size:13px;opacity:0;transform:translateY(12px);transition:opacity .25s,transform .25s;pointer-events:none}" +
      ".ldr-gwp-toast.is-in{opacity:1;transform:none}" +
      ".ldr-gwp-toast img{width:38px;height:38px;object-fit:cover;border-radius:6px}" +
      ".ldr-gwp-toast span{display:block;font-size:11px;opacity:.65;margin-top:2px}";
    var st = document.createElement("style");
    st.id = "ldr-gwp-style";
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ─── Arranque ─────────────────────────────────────────────────────────────
  function arrancar(intentos) {
    intentos = intentos || 0;
    var m = modal();
    if (!m) {
      if (intentos < 40) setTimeout(function () { arrancar(intentos + 1); }, 150);
      return;
    }
    estilos();
    new MutationObserver(function (muts) {
      // ignorar los cambios que hace este mismo script
      for (var i = 0; i < muts.length; i++) {
        var t = muts[i].target;
        if (t && t.closest && (t.closest("#" + BAR_ID) || t.closest(".ldr-gwp-tag") || t.closest(".ldr-gwp-vars"))) continue;
        programar();
        return;
      }
    }).observe(m, { childList: true, subtree: true, characterData: true });
    // Abrir/cerrar el drawer (clase del modal): al cerrarlo sin elegir la
    // variante del regalo, procesar() lo agrega con la primera disponible.
    new MutationObserver(function () { programar(); }).observe(m, { attributes: true, attributeFilter: ["class"] });
    var f = document.getElementById("product_form");
    if (f) f.addEventListener("change", function () { setTimeout(function () { actualizarPdp(); }, 50); });
    engancharTheme();
    setTimeout(engancharTheme, 1500);
    if (window.LS && LS.template === "product") {
      vigilarBarraFija();
      if (MQ_MOBILE && MQ_MOBILE.addEventListener) MQ_MOBILE.addEventListener("change", function () { actualizarPdp(); });
    }
    procesar();
  }

  function init() {
    if (!habilitado()) return;
    if (!reglasActivas().length) return;
    window.__ldrGwp = { cfg: CFG, estado: function () { return ESTADO; }, procesar: procesar, debug: function (v) { DEBUG = v !== false; } };
    arrancar();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
