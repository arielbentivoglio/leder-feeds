/**
 * cart-payment-info.js -- generado automaticamente por SyncPropio
 * (panel Modulos Custom > Carrito - Medios de Pago)
 * No editar a mano: se pisa en la proxima publicacion desde el panel.
 * Generado: 2026-12-09 11:53:59
 */
(function () {
  "use strict";

  var RUNTIME = {"transferenciaActivo": false, "transferenciaOrden": 1, "descuentoPct": 15.0, "cuotasActivo": true, "cuotasOrden": 2, "cuotasTexto": "Hasta {n} cuotas sin interés de {monto}", "cuotasUbicacion": "bajo_total", "tramos": [{"umbral": 499990.0, "cuotas": 12}, {"umbral": 399990.0, "cuotas": 9}, {"umbral": 149990.0, "cuotas": 6}, {"umbral": 0.0, "cuotas": 3}], "progresoActivo": true, "progresoEstilo": "linea", "progresoModo": "maximo", "progresoTexto": "Sumá {faltante} y pagá en [{n} cuotas sin interés]", "progresoMostrarLogrado": true, "progresoTextoLogrado": "¡Ya tenés [{n} cuotas sin interés]!", "progresoColorFondo": "#ffffff", "progresoColorTexto": "#e2001a", "progresoColorAcento": "#e2001a", "envioActivo": true, "envioOrden": 3, "envioUmbral": 99990.0, "envioTexto": "🚚  Envío GRATIS a CABA y GBA En compras superiores a $99.990 · Llega en 24hs hábiles"};

  // Punto de anclaje/posicion real en el DOM del carrito. Para reubicar el
  // bloque (ej. antes del boton en vez de despues) alcanza con cambiar estas
  // dos constantes, no hace falta tocar el resto del script.
  var ANCHOR_SELECTOR = "#ajax-cart-submit-div";
  var INSERT_POSITION = "afterend"; // debajo del boton "Iniciar compra"
  var MODAL_SELECTOR = "#modal-cart";
  var BLOCK_ID = "ldr-cart-payment-info";
  // Linea nativa de Tiendanube debajo del Total ("O $X con Transferencia"),
  // que aparece sola cuando la tienda tiene configurado un descuento por
  // medio de pago. El mensaje de cuotas sale en UNO solo de dos lugares
  // posibles (RUNTIME.cuotasUbicacion): "recuadro" (junto a Transferencia,
  // debajo del boton -- ver buildBlock) o "bajo_total" (linea propia debajo
  // de la nativa, sin tocarla -- ver updateExtraCuotasLine). Nunca los dos
  // a la vez.
  var NATIVE_TOTAL_SELECTOR = ".js-payment-discount-price-cart-container";
  var EXTRA_TOTAL_LINE_ID = "ldr-cart-native-cuotas-extra";

  var lastKey = null;

  // Aviso "Sumá $X y pagá en N cuotas". Si existe el footer fijo del modulo
  // Carrito - Envio compacto (#ldr-cart-footer) se engancha ahi; si no, usa el
  // total nativo del drawer.
  var PROG_ID = "ldr-cart-progreso";
  var FOOTER_SELECTOR = "#ldr-cart-footer";
  var FOOTER_ROW_SELECTOR = ".ldr-cf-row";
  var FOOTER_SUB_SELECTOR = ".ldr-cf-sub";
  var NATIVE_TOTAL_CONTAINER_SELECTOR = ".js-cart-total-container";


  function fmtEntero(n) {
    return "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function progresoFill(tpl, tramo, faltante, emStyle) {
    var out = escHtml(tpl)
      .replace(/\{n\}/g, function () { return tramo.cuotas; })
      .replace(/\{monto\}/g, function () { return fmtEntero(tramo.umbral / tramo.cuotas); })
      .replace(/\{faltante\}/g, function () {
        return '<strong style="font-weight:500;">' + fmtEntero(faltante) + "</strong>";
      });
    return out.replace(/\[([^\]]+)\]/g, function (m, g) {
      return '<span style="' + emStyle + '">' + g + "</span>";
    });
  }

  function progresoParts(subtotal) {
    if (!RUNTIME.cuotasActivo || !RUNTIME.progresoActivo) return null;
    var tramos = RUNTIME.tramos || [];
    if (!tramos.length) return null;

    var maxT = tramos[0];
    for (var i = 1; i < tramos.length; i++) {
      if (tramos[i].cuotas > maxT.cuotas) maxT = tramos[i];
    }

    var target = null;
    if (RUNTIME.progresoModo === "siguiente") {
      for (var j = 0; j < tramos.length; j++) {
        if (tramos[j].umbral > subtotal && (target === null || tramos[j].umbral < target.umbral)) {
          target = tramos[j];
        }
      }
    } else if (subtotal < maxT.umbral) {
      target = maxT;
    }

    var logrado = !target;
    if (logrado && (!RUNTIME.progresoMostrarLogrado || !RUNTIME.progresoTextoLogrado)) return null;

    var tpl = logrado ? RUNTIME.progresoTextoLogrado : RUNTIME.progresoTexto;
    var tramo = logrado ? maxT : target;
    var falt = logrado ? 0 : Math.ceil(target.umbral - subtotal);
    var pct = logrado ? 100 : Math.max(0, Math.min(100, Math.floor(subtotal / target.umbral * 100)));

    var estilo = RUNTIME.progresoEstilo;
    if (estilo !== "linea" && estilo !== "barra") estilo = "franja";
    var cf = RUNTIME.progresoColorFondo, ct = RUNTIME.progresoColorTexto, ca = RUNTIME.progresoColorAcento;
    var track = "rgba(127,127,127,.3)";
    var html;

    if (estilo === "linea") {
      html = '<div style="text-align:right;font-size:12px;line-height:1.6;margin-top:6px;font-weight:500;color:' + ct + ';">' +
        progresoFill(tpl, tramo, falt, "display:inline-block;background:" + ca + ";color:#fff;border-radius:999px;padding:3px 10px;font-size:11px;white-space:nowrap;") +
        "</div>";
    } else if (estilo === "barra") {
      html = '<div style="background:' + cf + ";color:" + ct + ';border-radius:8px;padding:9px 14px;font-size:12px;line-height:1.4;margin:0 0 8px;display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
        "<span>" + progresoFill(tpl, tramo, falt, "font-weight:500;") + "</span>" +
        '<span style="display:block;width:56px;height:4px;background:' + track + ';border-radius:2px;flex-shrink:0;overflow:hidden;">' +
        '<span style="display:block;height:100%;width:' + pct + "%;background:" + ca + ';"></span></span></div>';
    } else {
      var icon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3 10h18"></path></svg>';
      html = '<div style="background:' + cf + ";color:" + ct + ';border-radius:8px;overflow:hidden;margin:0 0 8px;">' +
        '<div style="padding:9px 14px;font-size:12px;line-height:1.4;display:flex;align-items:center;gap:8px;">' + icon +
        "<span>" + progresoFill(tpl, tramo, falt, "font-weight:500;") + "</span></div>" +
        '<div style="height:3px;background:' + track + ';"><div style="height:100%;width:' + pct + "%;background:" + ca + ';"></div></div></div>';
    }
    return { estilo: estilo, html: html };
  }

  function parseArNumber(text) {
    if (!text) return null;
    var match = text.match(/(\d{1,3}(?:\.\d{3})*(?:,\d+)?)/);
    if (!match) return null;
    var clean = match[1].replace(/\./g, "").replace(",", ".");
    var n = parseFloat(clean);
    return isNaN(n) ? null : n;
  }

  function formatArs(n) {
    n = Math.round(n * 100) / 100;
    var parts = n.toFixed(2).split(".");
    var intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return "$" + intPart + "," + parts[1];
  }

  function getCuotasTier(subtotal) {
    var tramos = RUNTIME.tramos || [];
    for (var i = 0; i < tramos.length; i++) {
      if (subtotal >= tramos[i].umbral) return tramos[i].cuotas;
    }
    return tramos.length ? tramos[tramos.length - 1].cuotas : null;
  }

  function getCartSubtotal(modal) {
    if (!modal) return null;
    var text = modal.textContent || "";
    var match = text.match(/Subtotal[^$]*\$\s*([\d.,]+)/i);
    if (!match) return null;
    return parseArNumber(match[1]);
  }

  // Monto que de verdad paga el cliente por los productos. El Subtotal del
  // drawer suma el regalo a su precio de lista (Tiendanube lo descuenta con
  // una promo nativa) y tampoco resta cupones, asi que las cuotas se calculan
  // sobre Total - envio, y nunca por encima del Subtotal. Si algo no se puede
  // leer, cae al Subtotal (el comportamiento de antes).
  function getCartPayable(modal, subtotal) {
    var totalEl = modal.querySelector(".js-cart-total");
    var total = totalEl ? parseArNumber(totalEl.textContent) : null;
    if (total === null || !(total > 0)) return subtotal;

    var envio = 0;
    var sel = modal.querySelector(".js-shipping-method:checked");
    if (sel) {
      var lab = sel.closest("label");
      var gratis = !!(lab && /gratis/i.test(lab.textContent || ""));
      var precio = parseFloat(sel.getAttribute("data-price"));
      envio = (gratis || isNaN(precio)) ? 0 : precio;
    }

    var neto = Math.round((total - envio) * 100) / 100;
    if (!(neto > 0)) return subtotal;
    return Math.min(subtotal, neto);
  }

  function renderCuotasTexto(subtotal) {
    var n = getCuotasTier(subtotal);
    if (!n) return null;
    var amount = subtotal / n;
    var texto = (RUNTIME.cuotasTexto || "{n} cuotas sin inter\u00e9s de {monto}")
      .replace(/\{n\}/g, n)
      .replace(/\{monto\}/g, formatArs(amount));
    return texto;
  }

  function cuotasLine(subtotal) {
    if (!RUNTIME.cuotasActivo || RUNTIME.cuotasUbicacion !== "recuadro") return "";
    var texto = renderCuotasTexto(subtotal);
    if (texto === null) return "";
    return '<div class="ldr-cart-payment-cuotas">' + texto + "</div>";
  }

  function updateExtraCuotasLine(modal, subtotal) {
    var existing = document.getElementById(EXTRA_TOTAL_LINE_ID);

    if (!RUNTIME.cuotasActivo || RUNTIME.cuotasUbicacion !== "bajo_total") {
      if (existing) existing.remove();
      return;
    }

    var nativeEl = modal.querySelector(NATIVE_TOTAL_SELECTOR);
    if (!nativeEl) {
      if (existing) existing.remove();
      return;
    }

    var texto = renderCuotasTexto(subtotal);
    if (texto === null) {
      if (existing) existing.remove();
      return;
    }

    var deseado = "O " + texto;

    if (existing) {
      if (existing.textContent.replace(/\s+/g, " ").trim() !== deseado) {
        existing.textContent = deseado;
      }
      // Si Tiendanube volvio a renderizar el bloque nativo, nuestra linea
      // puede haber quedado desacomodada -- la reubicamos siempre debajo.
      if (existing.previousElementSibling !== nativeEl) {
        nativeEl.insertAdjacentElement("afterend", existing);
      }
      return;
    }

    var line = document.createElement("div");
    line.id = EXTRA_TOTAL_LINE_ID;
    // Reusa solo las clases de estilo (no las "js-*", que son ganchos
    // internos de Tiendanube) para que se vea igual que la linea nativa.
    line.className = "text-accent font-small font-weight-normal mt-1 text-right";
    line.textContent = deseado;
    nativeEl.insertAdjacentElement("afterend", line);
  }

  function progresoAnchor(modal, estilo) {
    var footer = document.querySelector(FOOTER_SELECTOR);
    if (estilo === "linea") {
      var sub = footer && footer.querySelector(FOOTER_SUB_SELECTOR);
      if (sub) return sub;
      return document.getElementById(EXTRA_TOTAL_LINE_ID) || modal.querySelector(NATIVE_TOTAL_SELECTOR);
    }
    var row = footer && footer.querySelector(FOOTER_ROW_SELECTOR);
    if (row) return row;
    return modal.querySelector(NATIVE_TOTAL_CONTAINER_SELECTOR);
  }

  function updateProgreso(modal, subtotal) {
    var existing = document.getElementById(PROG_ID);
    var parts = progresoParts(subtotal);
    var anchor = parts ? progresoAnchor(modal, parts.estilo) : null;

    if (!parts || !anchor) {
      if (existing) existing.remove();
      return;
    }

    var pos = parts.estilo === "linea" ? "afterend" : "beforebegin";
    var key = parts.estilo + "|" + parts.html;

    if (!existing || existing.getAttribute("data-key") !== key) {
      if (existing) existing.remove();
      var el = document.createElement("div");
      el.id = PROG_ID;
      el.setAttribute("data-key", key);
      el.innerHTML = parts.html;
      anchor.insertAdjacentElement(pos, el);
      return;
    }

    // Si otro modulo re-renderizo el footer o TN volvio a pintar el total,
    // reubicamos el aviso en su lugar sin recrearlo.
    var enLugar = pos === "afterend"
      ? existing.previousElementSibling === anchor
      : existing.nextElementSibling === anchor;
    if (!enLugar) anchor.insertAdjacentElement(pos, existing);
  }

  function buildBlock(subtotal, pagable) {
    var items = [];

    if (RUNTIME.transferenciaActivo) {
      var transferPrice = subtotal * (1 - (RUNTIME.descuentoPct / 100));
      items.push({
        tipo: "box",
        orden: RUNTIME.transferenciaOrden,
        html: '<div class="ldr-cart-payment-transfer">' + formatArs(transferPrice) +
          ' con <span class="ldr-cart-payment-transfer-tag">Transferencia</span></div>'
      });
    }

    var cuotasHtml = cuotasLine(pagable);
    if (cuotasHtml) {
      items.push({ tipo: "box", orden: RUNTIME.cuotasOrden, html: cuotasHtml });
    }

    if (RUNTIME.envioActivo && RUNTIME.envioTexto && subtotal >= (RUNTIME.envioUmbral || 0)) {
      items.push({
        tipo: "banner",
        orden: RUNTIME.envioOrden,
        html: '<div class="ldr-cart-shipping-banner">' + RUNTIME.envioTexto + "</div>"
      });
    }

    if (!items.length) return null;

    items.sort(function (a, b) { return a.orden - b.orden; });

    // Agrupar en un mismo recuadro los items consecutivos tipo "box"
    // (Transferencia/Cuotas); los banners (Envio) siempre van sueltos.
    var htmlParts = [];
    var i = 0;
    while (i < items.length) {
      if (items[i].tipo === "box") {
        var group = [items[i].html];
        var j = i + 1;
        while (j < items.length && items[j].tipo === "box") {
          group.push(items[j].html);
          j++;
        }
        htmlParts.push('<div class="ldr-cart-payment-box">' + group.join("") + "</div>");
        i = j;
      } else {
        htmlParts.push(items[i].html);
        i++;
      }
    }

    var wrap = document.createElement("div");
    wrap.id = BLOCK_ID;
    wrap.className = "ldr-cart-payment-info";
    wrap.innerHTML = htmlParts.join("");
    return wrap;
  }

  function render() {
    var modal = document.querySelector(MODAL_SELECTOR);
    var anchor = document.querySelector(ANCHOR_SELECTOR);
    if (!modal || !anchor) return;

    var subtotal = getCartSubtotal(modal);
    if (subtotal === null) return;

    // Cuotas y aviso usan lo que paga el cliente; Transferencia y Envio gratis
    // siguen con el Subtotal como antes.
    var pagable = getCartPayable(modal, subtotal);

    updateExtraCuotasLine(modal, pagable);
    updateProgreso(modal, pagable);

    var key = subtotal + "|" + pagable;
    var existing = document.getElementById(BLOCK_ID);
    if (existing && key === lastKey) return; // nada cambio, no reinsertar
    if (existing) existing.remove();

    var block = buildBlock(subtotal, pagable);
    if (block) anchor.insertAdjacentElement(INSERT_POSITION, block);
    lastKey = key;
  }

  function startObserver(modal) {
    var observer = new MutationObserver(function () { render(); });
    observer.observe(modal, { childList: true, subtree: true, characterData: true });
  }

  function waitForModal(attempts) {
    attempts = attempts || 0;
    var modal = document.querySelector(MODAL_SELECTOR);
    if (modal) {
      startObserver(modal);
      render();
      return;
    }
    if (attempts >= 40) return; // ~6s, mismo patron de retry que otros modulos
    setTimeout(function () { waitForModal(attempts + 1); }, 150);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { waitForModal(); });
  } else {
    waitForModal();
  }
})();
