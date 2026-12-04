/**
 * cart-coupon.js -- generado automaticamente por SyncPropio
 * (panel Modulos Custom > Carrito - Cupon)
 * No editar a mano: se pisa en la proxima publicacion desde el panel.
 * Generado: 2026-12-04 11:12:24
 */
(function () {
  "use strict";

  var CFG = {"modo": "live", "abierto": false, "tiendas": {"ar": {"activo": true, "textos": {"titulo": "¿Tenés un cupón de descuento?", "placeholder": "Código del cupón", "boton": "Aplicar", "quitar": "Quitar", "aplicado": "Cupón aplicado:", "error": "El cupón no es válido o no aplica a este carrito.", "fila": "Descuento cupón"}}, "cl": {"activo": false, "textos": {"titulo": "¿Tienes un cupón de descuento?", "placeholder": "Código del cupón", "boton": "Aplicar", "quitar": "Quitar", "aplicado": "Cupón aplicado:", "error": "El cupón no es válido o no aplica a este carrito.", "fila": "Descuento cupón"}}}};

  // ─── Tienda / modo prueba ───────────────────────────────────────────────
  var STORE = (function () {
    var h = location.hostname || "";
    if (h.indexOf("leder.cl") !== -1) return "cl";
    if (h.indexOf("lederhd.com") !== -1) return "ar";
    return null;
  })();
  if (!STORE) return;
  var TIENDA = (CFG.tiendas || {})[STORE];
  if (!TIENDA || !TIENDA.activo) return;
  if (CFG.modo === "apagado") return;
  if (CFG.modo === "prueba") {
    // ?ldr_test=1 lo prende para esta pestaña (sobrevive a la navegacion);
    // ?ldr_test=0 lo apaga. Los clientes nunca lo ven.
    try {
      var qs = location.search || "";
      if (/[?&]ldr_test=1\b/.test(qs)) sessionStorage.setItem("ldr_test", "1");
      if (/[?&]ldr_test=0\b/.test(qs)) sessionStorage.removeItem("ldr_test");
      if (sessionStorage.getItem("ldr_test") !== "1") return;
    } catch (e) { return; }
  }
  var TX = TIENDA.textos || {};

  // ─── Selectores del drawer nativo (relevados en lederhd.com, 04/12) ───────
  var MODAL = "#modal-cart";
  var ANCHOR = ".js-cart-total-container";       // el bloque va justo antes del Total (debajo de envios)
  var SHIP_SEL = ".js-selected-shipping-method";  // envio elegido, data-price
  var BLOCK_ID = "ldr-coupon";
  var STYLE_ID = "ldr-coupon-style";

  function esc(s) {
    return (s == null ? "" : String(s)).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      "#" + BLOCK_ID + "{margin:0 0 14px;padding-top:10px;border-top:1px solid rgba(0,0,0,.08)}" +
      "#" + BLOCK_ID + " .ldr-coupon-toggle{display:flex;width:100%;justify-content:space-between;align-items:center;background:none;border:0;padding:2px 0;margin:0;color:inherit;font:inherit;text-align:left;cursor:pointer}" +
      "#" + BLOCK_ID + " .ldr-coupon-toggle-icon{font-size:18px;line-height:1;margin-left:8px}" +
      "#" + BLOCK_ID + " .ldr-coupon-form{display:flex;gap:8px;margin-top:8px}" +
      "#" + BLOCK_ID + " .ldr-coupon-form .js-coupon-input{flex:1;min-width:0;margin:0}" +
      "#" + BLOCK_ID + " .ldr-coupon-form .js-apply-coupon{flex-shrink:0;white-space:nowrap;margin:0;padding-left:16px;padding-right:16px}" +
      "#" + BLOCK_ID + " .js-coupon-input.input-error{border-color:#d0021b}" +
      "#" + BLOCK_ID + " .ldr-coupon-error{color:#d0021b;font-size:12px;margin-top:6px}" +
      "#" + BLOCK_ID + " .ldr-coupon-applied{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px;font-size:14px}" +
      "#" + BLOCK_ID + " .ldr-coupon-applied .js-remove-coupon{background:none;border:0;padding:0;color:inherit;text-decoration:underline;font-size:13px;cursor:pointer}" +
      "#" + BLOCK_ID + " .ldr-coupon-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-top:10px}";
    document.head.appendChild(st);
  }

  function blockHtml() {
    var abierto = !!CFG.abierto;
    return (
      '<div id="' + BLOCK_ID + '" class="js-visible-on-cart-filled ldr-coupon" data-store="coupon-input" data-error-text="' + esc(TX.error) + '">' +
        '<button type="button" class="ldr-coupon-toggle">' +
          '<span>' + esc(TX.titulo) + '</span>' +
          '<span class="ldr-coupon-toggle-icon">' +
            '<span class="js-accordion-private-toggle-inactive"' + (abierto ? ' style="display:none"' : '') + '>+</span>' +
            '<span class="js-accordion-private-toggle-active"' + (abierto ? '' : ' style="display:none"') + '>&minus;</span>' +
          '</span>' +
        '</button>' +
        '<div class="js-coupon-body"' + (abierto ? '' : ' style="display:none"') + '>' +
          '<div class="js-coupon-form ldr-coupon-form">' +
            '<input type="text" class="js-coupon-input form-control" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="' + esc(TX.placeholder) + '">' +
            '<button type="button" class="js-apply-coupon btn btn-primary">' +
              '<span class="js-apply-coupon-idle">' + esc(TX.boton) + '</span>' +
              '<span class="js-apply-coupon-loading" style="display:none">&hellip;</span>' +
            '</button>' +
          '</div>' +
          '<div class="js-coupon-error ldr-coupon-error" style="display:none"></div>' +
          '<div class="js-coupon-applied ldr-coupon-applied" style="display:none">' +
            '<span>' + esc(TX.aplicado) + ' <strong class="js-coupon-applied-code-text"></strong><span class="js-coupon-applied-percentage" style="display:none"></span></span>' +
            '<button type="button" class="js-remove-coupon">' +
              '<span class="js-remove-coupon-idle">' + esc(TX.quitar) + '</span>' +
              '<span class="js-remove-coupon-loading" style="display:none">&hellip;</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="js-coupon-discount-row ldr-coupon-row font-big text-accent" style="display:none">' +
          '<span>' + esc(TX.fila) + ':</span>' +
          '<span class="js-coupon-discount-amount text-right"></span>' +
        '</div>' +
      '</div>'
    );
  }

  // ─── Total ────────────────────────────────────────────────────────────────
  // Brasilia pinta el Total con LS.addToTotal(envio) = LS.data.cart.total +
  // envio (tambien "O $X con Transferencia" y cuotas). Dos problemas
  // relevados en vivo (04/12) con un cupon aplicado:
  //  1) Al aplicar/quitar, LS.refreshTotals actualiza LS.data.cart.total pero
  //     nadie redibuja el Total.
  //  2) Al cambiar cantidades, /cart/update/ devuelve cart.total SIN el cupon
  //     (aunque trae discount_coupon), y el drawer muestra el total sin
  //     descontarlo. Pasa tambien sin este modulo (cupon puesto por link o en
  //     el checkout). El checkout siempre cobra bien.
  // Se envuelve LS.refreshTotals: si el total vino sin el cupon, se descuenta
  // y se redibuja con la misma funcion del theme.
  function envioElegido() {
    var sel = document.querySelector(MODAL + " " + SHIP_SEL);
    return sel ? (parseFloat(sel.getAttribute("data-price")) || 0) : 0;
  }

  function repintarTotal() {
    try {
      if (!window.LS || typeof window.LS.addToTotal !== "function") return;
      window.LS.addToTotal(envioElegido());
    } catch (e) {}
  }

  var tRep1 = null, tRep2 = null;
  function programarRepintado() {
    clearTimeout(tRep1); clearTimeout(tRep2);
    tRep1 = setTimeout(repintarTotal, 60);
    tRep2 = setTimeout(repintarTotal, 900); // por si el theme repinta despues con el envio recalculado
  }

  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }

  // Devuelve el total correcto (sin envio) si la respuesta lo trajo sin el
  // cupon descontado; null si ya estaba bien o no hay cupon de monto/%.
  function totalSinCuponCorregido(resp) {
    var c = resp && resp.cart;
    if (!c || !c.coupon || !c.coupon.length) return null;
    var cup = c.coupon[0] || {};
    if (cup.type === "shipping" || cup.includes_shipping) return null;
    var dc = num(c.discount_coupon);
    if (dc <= 0) return null;
    var total = num(c.total);
    var promo = num(c.promotional_discount && c.promotional_discount.total_discount_amount);
    var bruto = num(c.subtotal) - promo;
    if (Math.abs(total - bruto) > 0.5) return null; // ya viene con el cupon descontado
    return Math.max(0, total - dc);
  }

  var accionHasta = 0;
  function marcarAccion() { accionHasta = Date.now() + 8000; }

  function crearEnvuelta(original) {
    return function (resp) {
      var r = original.apply(this, arguments);
      try {
        var LSx = window.LS;
        var corregido = totalSinCuponCorregido(resp);
        if (corregido !== null && LSx && LSx.data && LSx.data.cart) {
          LSx.data.cart.total = Math.round(corregido * 100);
          programarRepintado();
        } else if (Date.now() <= accionHasta) {
          programarRepintado(); // aplicar / quitar desde el bloque
        }
      } catch (e) {}
      return r;
    };
  }

  // La plataforma (re)asigna LS.refreshTotals cuando termina de cargar, a
  // veces despues de este script: con un setter, cualquier reasignacion
  // queda envuelta igual.
  function envolverRefreshTotals() {
    var LSx = window.LS;
    if (!LSx || LSx.__ldrCuponHook) return;
    var actual = LSx.refreshTotals;
    var envuelta = typeof actual === "function" ? crearEnvuelta(actual) : actual;
    try {
      Object.defineProperty(LSx, "refreshTotals", {
        configurable: true, enumerable: true,
        get: function () { return envuelta; },
        set: function (v) { envuelta = typeof v === "function" ? crearEnvuelta(v) : v; }
      });
      LSx.__ldrCuponHook = true;
    } catch (e) {
      if (typeof actual === "function") LSx.refreshTotals = envuelta;
    }
  }

  // ─── Estado inicial: cupon que ya venia aplicado ─────────────────────────
  // El HTML del drawer no dice si hay cupon. Si el total que renderizo el
  // servidor es menor que el subtotal, puede haberlo: recien ahi se pide el
  // carrito (POST /cart/update/ con la MISMA cantidad de un item = no cambia
  // nada) y se muestra el estado "aplicado" a mano. Una sola vez, al abrir el
  // drawer. No toca el total: el que renderizo el servidor ya esta bien.
  var sincronizado = false;
  function sincronizarInicial() {
    if (sincronizado) return;
    sincronizado = true;
    try {
      var items = window.LS && window.LS.cart && window.LS.cart.items;
      if (!items || !items.length || !window.fetch) return;
      var tEl = document.querySelector(MODAL + " .js-cart-total");
      var sEl = document.querySelector(MODAL + " .js-cart-subtotal");
      var totalSrv = tEl ? num(tEl.getAttribute("data-component-value")) : 0;
      var subSrv = sEl ? num(sEl.getAttribute("data-component-value") || sEl.getAttribute("data-priceraw")) : 0;
      if (!(totalSrv > 0 && subSrv > 0 && totalSrv < subSrv)) return; // sin descuentos: no hay cupon
      var it = items[0];
      var body = new URLSearchParams();
      body.set("quantity[" + it.item_id + "]", String(it.quantity));
      body.set("cart_page", "0");
      fetch("/cart/update/", { method: "POST", headers: { "X-Requested-With": "XMLHttpRequest" }, body: body })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          var c = d && d.success && d.cart;
          if (!c || !c.coupon || !c.coupon.length) return;
          mostrarAplicado(c.coupon[0], c.discount_coupon_short);
        })
        .catch(function () {});
    } catch (e) {}
  }

  function mostrarAplicado(cup, dcShort) {
    var b = document.getElementById(BLOCK_ID);
    if (!b || !cup || !cup.code) return;
    var code = b.querySelector(".js-coupon-applied-code-text");
    var pct = b.querySelector(".js-coupon-applied-percentage");
    var applied = b.querySelector(".js-coupon-applied");
    var form = b.querySelector(".js-coupon-form");
    var row = b.querySelector(".js-coupon-discount-row");
    var amt = b.querySelector(".js-coupon-discount-amount");
    if (code) code.textContent = cup.code;
    if (pct) {
      if (cup.type === "percentage" && num(cup.value) > 0) {
        pct.textContent = ": -" + Math.round(num(cup.value)) + "%";
        pct.style.display = "";
      } else {
        pct.textContent = "";
        pct.style.display = "none";
      }
    }
    if (applied) applied.style.display = "";
    if (form) form.style.display = "none";
    if (row && amt && dcShort && cup.type !== "shipping") {
      amt.textContent = "-" + dcShort;
      row.style.removeProperty("display");
    }
    abrir(true);
  }

  function abrir(si) {
    var b = document.getElementById(BLOCK_ID);
    if (!b) return;
    var body = b.querySelector(".js-coupon-body");
    var off = b.querySelector(".js-accordion-private-toggle-inactive");
    var on = b.querySelector(".js-accordion-private-toggle-active");
    if (body) body.style.display = si ? "" : "none";
    if (off) off.style.display = si ? "none" : "";
    if (on) on.style.display = si ? "" : "none";
    if (si) {
      var inp = b.querySelector(".js-coupon-input");
      // no robar el foco en mobile si ya hay un cupon aplicado
      if (inp && b.querySelector(".js-coupon-form").style.display !== "none" && window.innerWidth >= 768) {
        try { inp.focus({ preventScroll: true }); } catch (e) {}
      }
    }
  }

  function insertar(modal) {
    if (document.getElementById(BLOCK_ID)) return true;
    var anchor = modal.querySelector(ANCHOR);
    if (!anchor || !anchor.parentNode) return false;
    var tmp = document.createElement("div");
    tmp.innerHTML = blockHtml();
    var node = tmp.firstElementChild;
    anchor.parentNode.insertBefore(node, anchor);

    node.querySelector(".ldr-coupon-toggle").addEventListener("click", function (ev) {
      ev.preventDefault();
      var body = node.querySelector(".js-coupon-body");
      abrir(body.style.display === "none");
    });
    // Los clicks/Enter los procesa el componente de la plataforma (delegacion
    // sobre document); aca solo se marca que hubo una accion del cliente.
    node.addEventListener("click", function (ev) {
      if (ev.target.closest(".js-apply-coupon, .js-remove-coupon")) marcarAccion();
    }, true);
    node.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" && ev.target.closest(".js-coupon-input")) marcarAccion();
    }, true);
    return true;
  }

  // Si el theme ya trae el campo de cupon nativo en el drawer (ej. leder.cl,
  // o lederhd.com si se actualiza Brasilia y se activa la opcion), el modulo
  // no hace nada: el carrito queda 100% nativo y no se duplica el campo.
  function tieneCuponNativo(modal) {
    var n = modal.querySelectorAll('[data-store="coupon-input"]');
    for (var i = 0; i < n.length; i++) if (n[i].id !== BLOCK_ID) return true;
    return false;
  }

  function iniciar(intentos) {
    var modal = document.querySelector(MODAL);
    if (modal && tieneCuponNativo(modal)) return;
    if (!modal || !insertar(modal)) {
      if ((intentos || 0) >= 40) return;
      setTimeout(function () { iniciar((intentos || 0) + 1); }, 150);
      return;
    }
    injectStyle();
    envolverRefreshTotals();
    // Si el theme rehace el drawer, se vuelve a insertar. Observer solo sobre
    // el drawer, nunca sobre document.body.
    new MutationObserver(function () {
      envolverRefreshTotals(); // por si window.LS aparecio despues
      if (!document.getElementById(BLOCK_ID)) insertar(modal);
      if (!sincronizado && /\bmodal-show\b/.test(modal.className)) sincronizarInicial();
    }).observe(modal, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    if (/\bmodal-show\b/.test(modal.className)) sincronizarInicial();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { iniciar(0); });
  } else {
    iniciar(0);
  }
})();
