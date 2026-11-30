/**
 * cart-shipping-compact.js -- generado automaticamente por SyncPropio
 * (panel Modulos Custom > Carrito - Envio compacto)
 * No editar a mano: se pisa en la proxima publicacion desde el panel.
 * Generado: 2026-11-30 10:38:33
 */
(function () {
  "use strict";

  var CFG = {"modo": "prueba", "tiendas": ["ar"], "retiroDesplegable": true, "retiroAbiertoInicial": false, "textoResumen": "Desde {precio} · {opcion}", "colorResumen": "#1f6b3a", "ocultarRetirosCaros": true, "footerFijo": true, "footerSoloMobile": false};

  // ─── Tienda / modo prueba ───────────────────────────────────────────────
  var STORE = (function () {
    var h = location.hostname || "";
    if (h.indexOf("leder.cl") !== -1) return "cl";
    if (h.indexOf("lederhd.com") !== -1) return "ar";
    return null;
  })();
  if (!STORE || (CFG.tiendas || []).indexOf(STORE) === -1) return;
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

  // ─── Selectores del drawer nativo de Tiendanube (relevados en el DOM real) ─
  var MODAL = "#modal-cart";
  var RESPONSE = ".js-shipping-calculator-response";
  var TOTAL_CONT = ".js-cart-total-container";
  var TOTAL_VAL = ".js-cart-total";
  var TOTAL_DISC = ".js-payment-discount-price-cart-container";
  var TOTAL_CUOTAS_EXTRA = "#ldr-cart-native-cuotas-extra"; // lo agrega cart-payment-info.js
  var SUBMIT_DIV = "#ajax-cart-submit-div";
  var STYLE_ID = "ldr-csc-style";
  var FOOTER_ID = "ldr-cart-footer";
  var TOGGLE_ID = "ldr-retiro-toggle";

  var retiroAbierto = !!CFG.retiroAbiertoInicial;
  var MQ_MOBILE = window.matchMedia ? window.matchMedia("(max-width: 767px)") : null;

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      // Desplegable "Retirar por"
      "#" + TOGGLE_ID + "{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;margin:0 0 12px;padding:10px 12px;" +
        "background:#fff;border:1px solid #e2e2e2;border-radius:0;cursor:pointer;text-align:left;font:inherit;color:inherit}" +
      "#" + TOGGLE_ID + " .ldr-rt-txt{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}" +
      "#" + TOGGLE_ID + " .ldr-rt-title{font-weight:500}" +
      "#" + TOGGLE_ID + " .ldr-rt-sum{font-size:12px;color:" + (CFG.colorResumen || "#1f6b3a") + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      "#" + TOGGLE_ID + " .ldr-rt-chev{flex-shrink:0;transition:transform .2s}" +
      "#" + TOGGLE_ID + "[aria-expanded=true] .ldr-rt-chev{transform:rotate(180deg)}" +
      ".ldr-rt-native-head{display:none!important}" +
      ".ldr-rt-list-closed{display:none!important}" +
      // Footer fijo
      "#" + FOOTER_ID + "{flex-shrink:0;background:#fff;border-top:1px solid #e2e2e2;box-shadow:0 -6px 16px rgba(0,0,0,.06);padding:12px 16px 14px}" +
      "#" + FOOTER_ID + " .ldr-cf-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px}" +
      "#" + FOOTER_ID + " .ldr-cf-label{font-size:16px}" +
      "#" + FOOTER_ID + " .ldr-cf-total{font-size:19px;font-weight:600}" +
      "#" + FOOTER_ID + " .ldr-cf-sub{font-size:12px;text-align:right;line-height:1.45;margin-top:2px}" +
      "#" + FOOTER_ID + " .ldr-cf-sub:empty{display:none}" +
      "#" + FOOTER_ID + " .ldr-cf-btn{margin:10px 0 0!important;width:100%}" +
      // Con el footer prendido se ocultan el Total y el boton nativos. El boton
      // queda en el DOM (alto 0, en su lugar) porque el footer lo dispara.
      // NO usar position:absolute: el div quedaba en su posicion "estatica" al
      // fondo del contenido y estiraba el scroll del propio #modal-cart; en
      // mobile, al deslizar, el drawer entero subia y dejaba blanco abajo.
      "#modal-cart.ldr-footer-on " + TOTAL_CONT + "{display:none!important}" +
      "#modal-cart.ldr-footer-on " + SUBMIT_DIV + "{position:static!important;height:0!important;overflow:hidden!important;margin:0!important;padding:0!important;border:0!important}" +
      // El scroll queda dentro de la lista: no se "contagia" al drawer ni a la pagina.
      "#modal-cart.ldr-footer-on .modal-body{overscroll-behavior:contain}";
    document.head.appendChild(st);
  }

  function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }

  // Texto "visible" de un nodo nativo que puede estar oculto por nuestro CSS:
  // saltea los hijos que Tiendanube esconde con style="display:none" o .hidden
  // (ej. "en cuotas" dentro de la linea de Transferencia).
  function textoVisible(el) {
    if (!el || el.nodeType !== 1) return "";
    if (el.style && el.style.display === "none") return "";
    if (el.classList && el.classList.contains("hidden")) return "";
    var out = "";
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3) out += n.textContent;
      else if (n.nodeType === 1) out += " " + textoVisible(n) + " ";
    }
    return norm(out);
  }

  function parsePrecio(text) {
    var t = norm(text);
    if (!t) return null;
    if (/gratis/i.test(t)) return 0;
    var m = t.match(/(\d{1,3}(?:\.\d{3})*(?:,\d+)?|\d+(?:,\d+)?)/);
    if (!m) return null;
    var n = parseFloat(m[1].replace(/\./g, "").replace(",", "."));
    return isNaN(n) ? null : n;
  }

  function itemPrecio(li) {
    var el = li.querySelector(".radio-button-text .text-right");
    return el ? parsePrecio(el.textContent) : null;
  }

  function itemNombre(li) {
    var el = li.querySelector(".radio-button-text .mr-4");
    if (!el) return "";
    // primera linea con texto (el nombre); las siguientes son fecha/horario
    var lineas = (el.innerText || el.textContent || "").split("\n").map(norm).filter(Boolean);
    return lineas[0] || "";
  }

  // "Showroom Avellaneda - Dean Funes 436, Avellaneda" -> "Showroom Avellaneda"
  function nombreCorto(n) {
    return norm(String(n || "").split(" - ")[0]);
  }

  function itemSeleccionado(li) {
    var inp = li.querySelector("input.js-shipping-method");
    var lab = li.querySelector("label.js-shipping-radio");
    return !!((inp && inp.checked) || (lab && lab.classList.contains("selected")));
  }

  function formatPrecio(n) {
    if (n === 0) return "GRATIS";
    var entero = Math.round(n) === n;
    var parts = n.toFixed(entero ? 0 : 2).split(".");
    var ip = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return "$" + ip + (entero ? "" : "," + parts[1]);
  }

  function escHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // ─── Encontrar los bloques "Envio a domicilio" / "Retirar por" ──────────
  // Tiendanube arma: <div.font-medium> titulo </div> + <ul.radio-button-container>.
  function bloques(resp) {
    var out = { domicilio: null, retiro: null, retiroHead: null };
    var hijos = resp.children;
    for (var i = 0; i < hijos.length; i++) {
      var el = hijos[i];
      if (el.tagName !== "DIV" || el.id === TOGGLE_ID) continue;
      var txt = norm(el.textContent).toLowerCase();
      var sig = el.nextElementSibling;
      if (!sig || sig.tagName !== "UL") continue;
      if (txt.indexOf("retirar") === 0) { out.retiro = sig; out.retiroHead = el; }
      else if (txt.indexOf("env") === 0) { out.domicilio = sig; }
    }
    return out;
  }

  // ─── Ocultar retiros mas caros que el envio a domicilio mas barato ─────
  function aplicarOcultarCaros(b) {
    if (!b.retiro) return;
    var items = b.retiro.querySelectorAll("li.js-shipping-list-item");
    var minDom = null;
    if (CFG.ocultarRetirosCaros && b.domicilio) {
      var doms = b.domicilio.querySelectorAll("li.js-shipping-list-item");
      for (var i = 0; i < doms.length; i++) {
        var p = itemPrecio(doms[i]);
        if (p !== null && (minDom === null || p < minDom)) minDom = p;
      }
    }
    for (var j = 0; j < items.length; j++) {
      var li = items[j];
      var precio = itemPrecio(li);
      var ocultar = minDom !== null && precio !== null && precio > minDom && !itemSeleccionado(li);
      var ya = li.getAttribute("data-ldr-oculto") === "1";
      if (ocultar && !ya) { li.style.setProperty("display", "none", "important"); li.setAttribute("data-ldr-oculto", "1"); }
      if (!ocultar && ya) { li.style.removeProperty("display"); li.removeAttribute("data-ldr-oculto"); }
    }
    // "Ver mas opciones de retiro": si todo lo que esconde quedo oculto, sacar el link
    var otros = b.retiro.querySelector(".js-other-pickup-options");
    var link = b.retiro.querySelector(".js-show-other-pickup-options");
    if (otros && link) {
      var visibles = otros.querySelectorAll("li.js-shipping-list-item:not([data-ldr-oculto])").length;
      var tapar = visibles === 0;
      if (tapar && link.getAttribute("data-ldr-oculto") !== "1") { link.style.setProperty("display", "none", "important"); link.setAttribute("data-ldr-oculto", "1"); }
      if (!tapar && link.getAttribute("data-ldr-oculto") === "1") { link.style.removeProperty("display"); link.removeAttribute("data-ldr-oculto"); }
    }
  }

  function retiroVisibles(b) {
    var out = [];
    var items = b.retiro.querySelectorAll("li.js-shipping-list-item");
    for (var i = 0; i < items.length; i++) {
      if (items[i].getAttribute("data-ldr-oculto") === "1") continue;
      out.push(items[i]);
    }
    return out;
  }

  function resumenRetiro(b) {
    var items = retiroVisibles(b);
    for (var i = 0; i < items.length; i++) {
      if (itemSeleccionado(items[i])) {
        var p = itemPrecio(items[i]);
        return "Elegido: " + nombreCorto(itemNombre(items[i])) + (p !== null ? " · " + formatPrecio(p) : "");
      }
    }
    var mejor = null, mejorP = null;
    for (var j = 0; j < items.length; j++) {
      var pj = itemPrecio(items[j]);
      if (pj === null) continue;
      if (mejorP === null || pj < mejorP) { mejorP = pj; mejor = items[j]; }
    }
    if (!mejor) return items.length ? items.length + (items.length === 1 ? " opción" : " opciones") : "";
    return (CFG.textoResumen || "Desde {precio} · {opcion}")
      .replace(/\{precio\}/g, formatPrecio(mejorP))
      .replace(/\{opcion\}/g, nombreCorto(itemNombre(mejor)));
  }

  // ─── Desplegable "Retirar por" ─────────────────────────────────────────
  function aplicarDesplegable(resp, b) {
    var toggle = document.getElementById(TOGGLE_ID);
    if (!CFG.retiroDesplegable || !b.retiro || !b.retiroHead) {
      if (toggle) toggle.remove();
      if (b.retiroHead) b.retiroHead.classList.remove("ldr-rt-native-head");
      if (b.retiro) b.retiro.classList.remove("ldr-rt-list-closed");
      return;
    }
    var visibles = retiroVisibles(b);
    var haySeleccion = visibles.some(itemSeleccionado);
    var abierto = retiroAbierto || haySeleccion;

    if (!toggle || toggle.parentNode !== resp || toggle.nextElementSibling !== b.retiroHead) {
      if (toggle) toggle.remove();
      toggle = document.createElement("button");
      toggle.type = "button";
      toggle.id = TOGGLE_ID;
      toggle.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>' +
        '<span class="ldr-rt-txt"><span class="ldr-rt-title"></span><span class="ldr-rt-sum"></span></span>' +
        '<svg class="ldr-rt-chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
      toggle.addEventListener("click", function (ev) {
        ev.preventDefault();
        retiroAbierto = toggle.getAttribute("aria-expanded") !== "true";
        aplicar();
      });
      resp.insertBefore(toggle, b.retiroHead);
    }

    var titulo = norm(b.retiroHead.textContent) || "Retirar por";
    var resumen = visibles.length ? resumenRetiro(b) : "";
    var tEl = toggle.querySelector(".ldr-rt-title");
    var sEl = toggle.querySelector(".ldr-rt-sum");
    if (tEl.textContent !== titulo) tEl.textContent = titulo;
    if (sEl.textContent !== resumen) sEl.textContent = resumen;
    var exp = abierto ? "true" : "false";
    if (toggle.getAttribute("aria-expanded") !== exp) toggle.setAttribute("aria-expanded", exp);

    // Sin ninguna opcion visible (todas ocultas por caras): no mostrar la seccion
    var mostrarSeccion = visibles.length > 0;
    var disp = mostrarSeccion ? "" : "none";
    if (toggle.style.display !== disp) toggle.style.display = disp;
    if (!b.retiroHead.classList.contains("ldr-rt-native-head")) b.retiroHead.classList.add("ldr-rt-native-head");
    var cerrar = !abierto || !mostrarSeccion;
    if (cerrar !== b.retiro.classList.contains("ldr-rt-list-closed")) b.retiro.classList.toggle("ldr-rt-list-closed", cerrar);
  }

  // ─── Footer fijo (Total + Iniciar compra) ───────────────────────────────
  function footerHabilitado() {
    if (!CFG.footerFijo) return false;
    if (CFG.footerSoloMobile && !(MQ_MOBILE && MQ_MOBILE.matches)) return false;
    return true;
  }

  function carritoConItems(modal) {
    var submit = modal.querySelector(SUBMIT_DIV);
    if (!submit) return false;
    var wrap = submit.parentElement; // .js-visible-on-cart-filled
    return !!wrap && getComputedStyle(wrap).display !== "none";
  }

  // Tiendanube oculta #ajax-cart-submit-div (jQuery .hide() -> display:none)
  // cuando la compra no esta habilitada, ej. monto minimo no alcanzado. En ese
  // caso el footer no ofrece el boton: igual que el carrito original.
  function checkoutHabilitado(modal) {
    var div = modal.querySelector(SUBMIT_DIV);
    return !!div && getComputedStyle(div).display !== "none";
  }

  function aplicarFooter(modal) {
    var form = modal.querySelector("form");
    var footer = document.getElementById(FOOTER_ID);
    var nativeInput = modal.querySelector(SUBMIT_DIV + " input[type=submit], " + SUBMIT_DIV + " .btn-primary");
    var on = footerHabilitado() && form && nativeInput && carritoConItems(modal);

    if (!on) {
      if (footer) footer.remove();
      if (modal.classList.contains("ldr-footer-on")) modal.classList.remove("ldr-footer-on");
      return;
    }

    if (!footer || footer.parentNode !== form) {
      if (footer) footer.remove();
      footer = document.createElement("div");
      footer.id = FOOTER_ID;
      footer.innerHTML =
        '<div class="ldr-cf-row"><span class="ldr-cf-label">Total:</span><span class="ldr-cf-total"></span></div>' +
        '<div class="ldr-cf-sub text-accent"></div>' +
        '<button type="button" class="ldr-cf-btn btn btn-primary btn-big btn-block"></button>';
      footer.querySelector(".ldr-cf-btn").addEventListener("click", function (ev) {
        ev.preventDefault();
        var real = modal.querySelector(SUBMIT_DIV + " input[type=submit], " + SUBMIT_DIV + " .btn-primary");
        if (!real || real.disabled || !checkoutHabilitado(modal)) return;
        // requestSubmit(real) y no real.click(): el form se envia con el boton
        // nativo como "submitter" (mismo POST /comprar/ y misma validacion de
        // Tiendanube, que escucha "submit" y mira e.submitter), pero sin un
        // segundo click sintetico. Ese segundo click lo volvia a procesar el
        // pixel de Meta (fbevents.js) y sumaba ~150 ms antes de salir al checkout.
        var form = real.form;
        if (form && typeof form.requestSubmit === "function") form.requestSubmit(real);
        else real.click();
      });
      form.appendChild(footer);
    }
    if (!modal.classList.contains("ldr-footer-on")) modal.classList.add("ldr-footer-on");

    var totalEl = modal.querySelector(TOTAL_CONT + " " + TOTAL_VAL);
    var total = totalEl ? norm(totalEl.textContent) : "";
    var subs = [];
    var disc = modal.querySelector(TOTAL_CONT + " " + TOTAL_DISC);
    var discTxt = textoVisible(disc);
    if (discTxt) subs.push(discTxt);
    var cuotasTxt = textoVisible(modal.querySelector(TOTAL_CUOTAS_EXTRA));
    if (cuotasTxt) subs.push(cuotasTxt);
    var subHtml = subs.map(escHtml).join("<br>");
    var btnTxt = norm(nativeInput.value || nativeInput.textContent) || "Iniciar compra";

    var tEl = footer.querySelector(".ldr-cf-total");
    var sEl = footer.querySelector(".ldr-cf-sub");
    var bEl = footer.querySelector(".ldr-cf-btn");
    if (tEl.textContent !== total) tEl.textContent = total;
    if (sEl.innerHTML !== subHtml) sEl.innerHTML = subHtml;
    if (bEl.textContent !== btnTxt) bEl.textContent = btnTxt;
    if (bEl.disabled !== !!nativeInput.disabled) bEl.disabled = !!nativeInput.disabled;
    var mostrarBtn = checkoutHabilitado(modal);
    var dispBtn = mostrarBtn ? "" : "none";
    if (bEl.style.display !== dispBtn) bEl.style.display = dispBtn;
  }

  // ─── Ciclo ──────────────────────────────────────────────────────────────
  var pendiente = false;
  function aplicar() {
    pendiente = false;
    var modal = document.querySelector(MODAL);
    if (!modal) return;
    var resp = modal.querySelector(RESPONSE);
    if (resp) {
      var b = bloques(resp);
      aplicarOcultarCaros(b);
      aplicarDesplegable(resp, b);
    }
    aplicarFooter(modal);
  }

  function programar() {
    if (pendiente) return;
    pendiente = true;
    // setTimeout y no requestAnimationFrame: rAF se congela con la pestana en
    // segundo plano y el drawer quedaria desactualizado al volver.
    setTimeout(aplicar, 16);
  }

  function iniciar(intentos) {
    intentos = intentos || 0;
    var modal = document.querySelector(MODAL);
    if (!modal) {
      if (intentos >= 40) return; // ~6s, mismo patron de reintento que los demas modulos
      setTimeout(function () { iniciar(intentos + 1); }, 150);
      return;
    }
    injectStyle();
    // Observer solo sobre el drawer, nunca sobre document.body (ver CONTEXT_CARRITO_MEDIOS_PAGO_v1).
    new MutationObserver(programar).observe(modal, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ["class", "style", "disabled", "value"]
    });
    if (MQ_MOBILE) {
      if (MQ_MOBILE.addEventListener) MQ_MOBILE.addEventListener("change", programar);
      else if (MQ_MOBILE.addListener) MQ_MOBILE.addListener(programar);
    }
    // El radio elegido cambia sin mutar el DOM (input.checked): escuchar el cambio.
    modal.addEventListener("change", programar, true);
    aplicar();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { iniciar(); });
  } else {
    iniciar();
  }
})();