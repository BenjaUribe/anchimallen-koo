(function () {
  "use strict";

  const DATA = window.ANCHIMALLEN_DATA;
  if (!DATA) return;

  const DIAS_SEMANA = [
    "Domingo",
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado"
  ];

  // Estado de la aplicación en memoria
  const state = {
    vistaActiva: "inicio",
    temporada: detectarTemporadaInicial(),
    pinActivo: "venta",
    capaMapa: "satelital",
    carrito: {}, // { "beerId::formatId": cantidad }
    entregaId: DATA.modalidadesEntrega[0].id
  };

  // Referencias del mapa Leaflet
  const mapCtx = {
    map: null,
    layers: {},
    markers: {}
  };

  // Utilidades
  function formatCLP(valor) {
    return "$" + Number(valor || 0).toLocaleString("es-CL");
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function obtenerFechaChile() {
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Santiago",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).formatToParts(now);

      const map = {};
      parts.forEach((p) => {
        if (p.type !== "literal") map[p.type] = Number(p.value);
      });
      const localDate = new Date(map.year, map.month - 1, map.day, map.hour, map.minute);
      return {
        month: map.month,
        day: map.day,
        dayOfWeek: localDate.getDay(),
        minutes: map.hour * 60 + map.minute
      };
    } catch (_) {
      const d = new Date();
      return {
        month: d.getMonth() + 1,
        day: d.getDate(),
        dayOfWeek: d.getDay(),
        minutes: d.getHours() * 60 + d.getMinutes()
      };
    }
  }

  function detectarTemporadaInicial() {
    if (DATA.temporadaConfig === "alta" || DATA.temporadaConfig === "regular") {
      return DATA.temporadaConfig;
    }
    const { month } = obtenerFechaChile();
    // Temporada Alta: Enero (1), Febrero (2), Marzo (3) y Julio (7)
    const mesesAlta = DATA.temporadas.alta.meses || [1, 2, 3, 7];
    return mesesAlta.includes(month) ? "alta" : "regular";
  }

  function horaAMinutos(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  }

  function formatearHoraVisible(hhmm) {
    return hhmm === "24:00" ? "00:00" : hhmm;
  }

  function evaluarEstadoActual(temporadaId) {
    const temp = DATA.temporadas[temporadaId] || DATA.temporadas.alta;
    const chile = obtenerFechaChile();
    const horarioHoy = temp.horarios[chile.dayOfWeek];
    const nombreDia = DIAS_SEMANA[chile.dayOfWeek];

    if (!horarioHoy) {
      return {
        abierto: false,
        textoCorto: "Cerrado hoy",
        textoHoy: `${nombreDia}: Cerrado (${temp.etiqueta})`,
        temporada: temp
      };
    }

    const minAbre = horaAMinutos(horarioHoy.abre);
    const minCierra = horaAMinutos(horarioHoy.cierra);
    const abierto = chile.minutes >= minAbre && chile.minutes < minCierra;

    return {
      abierto,
      textoCorto: abierto ? "Abierto ahora" : "Cerrado ahora",
      textoHoy: `Hoy ${nombreDia}: ${formatearHoraVisible(horarioHoy.abre)} – ${formatearHoraVisible(horarioHoy.cierra)} hrs`,
      temporada: temp
    };
  }

  function mostrarToast(mensaje) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = mensaje;
    el.hidden = false;
    clearTimeout(mostrarToast._timer);
    mostrarToast._timer = setTimeout(() => {
      el.hidden = true;
    }, 2400);
  }

  // =========================================================================
  // 1. Navegación entre las 3 vistas
  // =========================================================================
  function cambiarVista(vista, opciones = {}) {
    const vistasValidas = ["inicio", "cervezas", "foodtruck"];
    const destino = vistasValidas.includes(vista) ? vista : "inicio";
    state.vistaActiva = destino;

    document.querySelectorAll(".view").forEach((sec) => {
      const activa = sec.dataset.view === destino;
      sec.hidden = !activa;
      sec.classList.toggle("is-active", activa);
    });

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      if (btn.classList.contains("nav-link") || btn.classList.contains("bottom-nav-btn")) {
        btn.classList.toggle("is-active", btn.dataset.nav === destino);
      }
    });

    actualizarBarraMovilCarrito();

    if (!opciones.sinHash && window.location.hash !== `#${destino}`) {
      history.replaceState(null, "", `#${destino}`);
    }

    if (destino === "inicio" && mapCtx.map) {
      requestAnimationFrame(() => mapCtx.map.invalidateSize());
    }

    if (opciones.scrollToId) {
      requestAnimationFrame(() => {
        const target = document.getElementById(opciones.scrollToId);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } else if (!opciones.mantenerScroll) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  // =========================================================================
  // 2. Estado Abierto/Cerrado + Modo Verano/Invierno
  // =========================================================================
  function renderEstado() {
    const info = evaluarEstadoActual(state.temporada);
    const esRegular = state.temporada === "regular";

    // Status card en Inicio
    const livePill = document.getElementById("live-status-pill");
    const liveLabel = document.getElementById("live-status-label");
    const seasonTag = document.getElementById("season-tag");
    const todayEl = document.getElementById("status-today-hours");
    const summaryEl = document.getElementById("status-season-summary");
    const noteEl = document.getElementById("status-season-note");

    if (livePill && liveLabel) {
      livePill.classList.toggle("is-open", info.abierto);
      livePill.classList.toggle("is-closed", !info.abierto);
      liveLabel.textContent = info.textoCorto;
    }

    if (seasonTag) {
      seasonTag.textContent = `${info.temporada.etiqueta} · ${info.temporada.periodo}`;
      seasonTag.classList.toggle("is-winter", esRegular);
    }

    if (todayEl) todayEl.textContent = info.textoHoy;
    if (summaryEl) summaryEl.textContent = info.temporada.resumenHorario;
    if (noteEl) noteEl.textContent = info.temporada.nota;

    document.querySelectorAll(".season-btn").forEach((btn) => {
      const active = btn.dataset.season === state.temporada;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    renderFoodtruckInfoStrip();
  }

  // =========================================================================
  // 3. Mapa interactivo Leaflet (Satelital + Calles) con 2 pines
  // =========================================================================
  function crearIconoPin(loc, numero, seleccionado) {
    const mod = loc.id === "foodtruck" ? "foodtruck" : "venta";
    const etiquetaCorta = loc.id === "foodtruck" ? "Food Truck" : "Cervecería";
    return window.L.divIcon({
      className: "ak-leaflet-pin",
      iconSize: [0, 0],
      iconAnchor: [0, 0],
      popupAnchor: [0, -34],
      html: `
        <div class="ak-pin-wrap ${seleccionado ? "is-selected" : ""}">
          <span class="ak-pin-bubble ak-pin-bubble--${mod}">${numero}</span>
          <span class="ak-pin-label">${escapeHTML(etiquetaCorta)}</span>
        </div>
      `
    });
  }

  function initLeafletMap() {
    const container = document.getElementById("leaflet-map");
    if (!container) return;

    if (typeof window.L === "undefined") {
      const fb = document.getElementById("map-fallback");
      if (fb) {
        fb.textContent =
          "Mapa satelital no disponible sin conexión. Usa los botones directos de Google Maps o Waze.";
      }
      return;
    }

    // Limpiar mensaje de carga
    container.innerHTML = "";

    const coords = DATA.ubicaciones.map((u) => [u.lat, u.lng]);
    const map = window.L.map(container, {
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true
    });

    // Capa 1: Satelital (Esri World Imagery) + etiquetas de calles/lugares
    const esriSat = window.L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        maxZoom: 19,
        attribution: "Imágenes © Esri"
      }
    );
    const esriLabels = window.L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
      {
        maxZoom: 19,
        opacity: 0.9
      }
    );
    const capaSatelital = window.L.layerGroup([esriSat, esriLabels]);

    // Capa 2: Calles liviano (OpenStreetMap)
    const capaCalles = window.L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution: "© OpenStreetMap"
      }
    );

    capaSatelital.addTo(map);
    mapCtx.map = map;
    mapCtx.layers = {
      satelital: capaSatelital,
      calles: capaCalles
    };

    // Línea punteada conectando Cervecería y Food Truck (~110 m)
    if (coords.length === 2) {
      window.L.polyline(coords, {
        color: "#F6C453",
        weight: 3,
        dashArray: "6 6",
        opacity: 0.9
      }).addTo(map);
    }

    // Marcadores personalizados
    DATA.ubicaciones.forEach((loc, idx) => {
      const num = idx + 1;
      const marker = window.L.marker([loc.lat, loc.lng], {
        icon: crearIconoPin(loc, num, loc.id === state.pinActivo),
        title: loc.nombre
      }).addTo(map);

      marker.bindPopup(
        `<strong>${escapeHTML(loc.nombre)}</strong><br><small>${escapeHTML(loc.badge)}</small>`
      );

      marker.on("click", () => {
        renderPinActivo(loc.id, { enfocarMapa: false });
      });

      mapCtx.markers[loc.id] = { marker, loc, num };
    });

    ajustarVistaAmbosPines();
  }

  function ajustarVistaAmbosPines() {
    if (!mapCtx.map) return;
    const bounds = window.L.latLngBounds(DATA.ubicaciones.map((u) => [u.lat, u.lng]));
    mapCtx.map.fitBounds(bounds, { padding: [55, 55], maxZoom: 18 });
  }

  function cambiarCapaMapa(capaId) {
    if (!mapCtx.map || !mapCtx.layers[capaId]) return;
    state.capaMapa = capaId;

    Object.entries(mapCtx.layers).forEach(([id, layer]) => {
      if (id === capaId) {
        if (!mapCtx.map.hasLayer(layer)) layer.addTo(mapCtx.map);
      } else if (mapCtx.map.hasLayer(layer)) {
        mapCtx.map.removeLayer(layer);
      }
    });

    document.querySelectorAll("[data-map-layer]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.mapLayer === capaId);
    });
  }

  function renderPinActivo(pinId, opciones = { enfocarMapa: true }) {
    state.pinActivo = pinId;
    const loc = DATA.ubicaciones.find((u) => u.id === pinId) || DATA.ubicaciones[0];

    document.querySelectorAll("[data-pin-select]").forEach((el) => {
      const selected = el.dataset.pinSelect === loc.id;
      el.classList.toggle("is-selected", selected);
      if (el.classList.contains("pin-tab")) {
        el.classList.toggle("is-active", selected);
        el.setAttribute("aria-selected", String(selected));
      }
    });

    // Actualizar estilos de marcadores en Leaflet
    if (mapCtx.map) {
      Object.values(mapCtx.markers).forEach(({ marker, loc: mLoc, num }) => {
        marker.setIcon(crearIconoPin(mLoc, num, mLoc.id === loc.id));
      });

      const activeEntry = mapCtx.markers[loc.id];
      if (activeEntry && opciones.enfocarMapa !== false) {
        mapCtx.map.setView([loc.lat, loc.lng], Math.max(mapCtx.map.getZoom(), 18), {
          animate: true
        });
        activeEntry.marker.openPopup();
      }
    }

    const detailsEl = document.getElementById("pin-details");
    if (!detailsEl) return;

    const gmapsUrl =
      loc.googleMapsUrl ||
      `https://www.google.com/maps/search/?api=1&query=${loc.lat},${loc.lng}`;
    const wazeUrl = `https://waze.com/ul?ll=${loc.lat},${loc.lng}&navigate=yes`;
    const badgeClass = loc.id === "foodtruck" ? "badge--forest" : "badge--amber";

    detailsEl.innerHTML = `
      <div>
        <div class="pin-meta-top">
          <span class="badge ${badgeClass}">${escapeHTML(loc.tipo)}</span>
          <span class="badge">${escapeHTML(loc.badge)}</span>
        </div>
        <h3>${escapeHTML(loc.nombre)}</h3>
        <p><strong>Dirección:</strong> ${escapeHTML(loc.direccion)}</p>
        <p>${escapeHTML(loc.referencia)}</p>
        <p class="pin-distance">${escapeHTML(loc.distanciaNota)}</p>
      </div>
      <div class="pin-actions">
        <a class="btn-primary btn-sm" href="${escapeHTML(gmapsUrl)}" target="_blank" rel="noopener">Abrir en Google Maps</a>
        <a class="btn-outline btn-sm" href="${wazeUrl}" target="_blank" rel="noopener">Ir con Waze</a>
        <button type="button" class="btn-outline btn-sm" id="copy-coords-btn" data-coords="${loc.lat}, ${loc.lng}">Copiar coord.</button>
      </div>
    `;

    const copyBtn = document.getElementById("copy-coords-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const coordsText = copyBtn.dataset.coords;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(coordsText).then(
            () => mostrarToast("Coordenadas copiadas: " + coordsText),
            () => mostrarToast("Coordenadas: " + coordsText)
          );
        } else {
          mostrarToast("Coordenadas: " + coordsText);
        }
      });
    }
  }

  // =========================================================================
  // 4. Catálogo de Cervezas + Pre-pedido WhatsApp
  // =========================================================================
  function claveCarrito(beerId, formatId) {
    return `${beerId}::${formatId}`;
  }

  function renderCatalogo() {
    const listEl = document.getElementById("beer-list");
    if (!listEl) return;

    listEl.innerHTML = DATA.cervezas
      .map((beer) => {
        const formatosHtml = beer.formatos
          .map((fmt) => {
            const key = claveCarrito(beer.id, fmt.id);
            const qty = state.carrito[key] || 0;
            return `
              <div class="format-row">
                <div class="format-meta">
                  <span class="format-name">${escapeHTML(fmt.etiqueta)}</span>
                  <span class="format-price">${formatCLP(fmt.precio)}</span>
                </div>
                <div class="qty-control" aria-label="Cantidad de ${escapeHTML(beer.nombre)} ${escapeHTML(fmt.etiqueta)}">
                  <button type="button" class="qty-btn" data-qty-delta="-1" data-key="${escapeHTML(key)}" aria-label="Quitar uno" ${qty === 0 ? "disabled" : ""}>−</button>
                  <span class="qty-value" data-qty-display="${escapeHTML(key)}">${qty}</span>
                  <button type="button" class="qty-btn" data-qty-delta="1" data-key="${escapeHTML(key)}" aria-label="Agregar uno">+</button>
                </div>
              </div>
            `;
          })
          .join("");

        const visualHtml = beer.imagen
          ? `<img src="${escapeHTML(beer.imagen)}" alt="Sello ${escapeHTML(beer.nombre)}" class="beer-icon-img" width="76" height="76" loading="lazy" decoding="async">`
          : `<div class="beer-swatch" style="background:${escapeHTML(beer.colorHex)}; border-color:${escapeHTML(beer.colorBorde)};" aria-hidden="true"></div>`;

        return `
          <article class="beer-card">
            <div class="beer-top">
              ${visualHtml}
              <div class="beer-info">
                <div class="beer-title-row">
                  <h2>${escapeHTML(beer.nombre)}</h2>
                  ${beer.destacada ? `<span class="badge badge--amber">${escapeHTML(beer.destacada)}</span>` : ""}
                </div>
                <div class="beer-specs">
                  <span>${escapeHTML(beer.estilo)}</span>
                  ${beer.abv ? `<span>·</span><span>${escapeHTML(beer.abv)} alc.</span>` : ""}
                  ${beer.ibu ? `<span>·</span><span>${escapeHTML(beer.ibu)}</span>` : ""}
                </div>
                ${beer.descripcion ? `<p class="beer-desc">${escapeHTML(beer.descripcion)}</p>` : ""}
              </div>
            </div>
            <div class="format-rows">${formatosHtml}</div>
          </article>
        `;
      })
      .join("");
  }

  function renderParaServir() {
    const grid = document.getElementById("serve-grid");
    if (!grid || !DATA.formatosParaServir) return;

    grid.innerHTML = DATA.formatosParaServir
      .map(
        (fmt) => `
        <div class="serve-item">
          <strong>${escapeHTML(fmt.nombre)}</strong>
          <span>${escapeHTML(fmt.nota)}</span>
          <span class="serve-price">${formatCLP(fmt.precio)}</span>
        </div>
      `
      )
      .join("");
  }

  function renderModalidadesEntrega() {
    const hoursEl = document.getElementById("delivery-hours-note");
    if (hoursEl && DATA.deliveryHorarioTexto) {
      hoursEl.textContent = "Horario delivery: " + DATA.deliveryHorarioTexto;
    }

    const container = document.getElementById("delivery-options");
    if (!container) return;

    container.innerHTML = DATA.modalidadesEntrega
      .map((opt) => {
        const checked = opt.id === state.entregaId;
        return `
          <label class="delivery-opt ${checked ? "is-selected" : ""}">
            <input type="radio" name="delivery-mode" value="${escapeHTML(opt.id)}" ${checked ? "checked" : ""}>
            <span class="delivery-opt-text">
              <strong>${escapeHTML(opt.etiqueta)}</strong>
              <small>${escapeHTML(opt.detalle)}</small>
            </span>
          </label>
        `;
      })
      .join("");
  }

  function obtenerEntregaActiva() {
    return (
      DATA.modalidadesEntrega.find((m) => m.id === state.entregaId) ||
      DATA.modalidadesEntrega[0]
    );
  }

  function obtenerItemsCarrito() {
    const items = [];
    DATA.cervezas.forEach((beer) => {
      beer.formatos.forEach((fmt) => {
        const key = claveCarrito(beer.id, fmt.id);
        const qty = state.carrito[key] || 0;
        if (qty > 0) {
          items.push({
            key,
            beerNombre: beer.nombre,
            formatoEtiqueta: fmt.etiqueta,
            precioUnitario: fmt.precio,
            cantidad: qty,
            subtotal: fmt.precio * qty
          });
        }
      });
    });
    return items;
  }

  function actualizarResumenPedido() {
    const items = obtenerItemsCarrito();
    const entrega = obtenerEntregaActiva();
    const totalUnidades = items.reduce((acc, it) => acc + it.cantidad, 0);
    const subtotalCervezas = items.reduce((acc, it) => acc + it.subtotal, 0);
    const recargoEnvio = items.length > 0 ? Number(entrega.recargo || 0) : 0;
    const totalCLP = subtotalCervezas + recargoEnvio;

    const itemsContainer = document.getElementById("order-items-container");
    const totalEl = document.getElementById("order-total");
    const clearBtn = document.getElementById("clear-cart-btn");
    const waLabel = document.getElementById("send-whatsapp-label");

    if (itemsContainer) {
      if (items.length === 0) {
        itemsContainer.innerHTML = `
          <p class="order-empty">
            Aún no agregas cervezas. Selecciona cantidades con <strong>+</strong> o envía una consulta directa por WhatsApp.
          </p>
        `;
      } else {
        const linesHtml = items
          .map(
            (it) => `
            <div class="order-line">
              <span><strong>${it.cantidad}×</strong> ${escapeHTML(it.beerNombre)} (${escapeHTML(it.formatoEtiqueta)})</span>
              <span>${formatCLP(it.subtotal)}</span>
            </div>
          `
          )
          .join("");
        const recargoHtml =
          recargoEnvio > 0
            ? `<div class="order-line"><span>Recargo delivery (Choshuenco)</span><span>${formatCLP(recargoEnvio)}</span></div>`
            : "";
        itemsContainer.innerHTML = linesHtml + recargoHtml;
      }
    }

    if (totalEl) totalEl.textContent = formatCLP(totalCLP);
    if (clearBtn) clearBtn.hidden = items.length === 0;
    if (waLabel) {
      waLabel.textContent =
        items.length > 0 ? "Pedir / Consultar por WhatsApp" : "Consultar por WhatsApp";
    }

    // Badges de navegación
    ["nav-cart-badge", "bottom-cart-badge"].forEach((id) => {
      const badge = document.getElementById(id);
      if (!badge) return;
      badge.textContent = String(totalUnidades);
      badge.hidden = totalUnidades === 0;
    });

    actualizarBarraMovilCarrito(totalUnidades, totalCLP);
  }

  function actualizarBarraMovilCarrito(totalUnidades, totalCLP) {
    const bar = document.getElementById("mobile-cart-bar");
    if (!bar) return;

    if (typeof totalUnidades !== "number") {
      const items = obtenerItemsCarrito();
      const entrega = obtenerEntregaActiva();
      totalUnidades = items.reduce((acc, it) => acc + it.cantidad, 0);
      const subtotal = items.reduce((acc, it) => acc + it.subtotal, 0);
      totalCLP = subtotal + (items.length > 0 ? Number(entrega.recargo || 0) : 0);
    }

    const mostrar = state.vistaActiva === "cervezas" && totalUnidades > 0;
    bar.hidden = !mostrar;

    const countEl = document.getElementById("mobile-cart-count");
    const totalEl = document.getElementById("mobile-cart-total");
    if (countEl) {
      countEl.textContent = `${totalUnidades} ${totalUnidades === 1 ? "producto" : "productos"}`;
    }
    if (totalEl) totalEl.textContent = formatCLP(totalCLP);
  }

  function modificarCantidad(key, delta) {
    const actual = state.carrito[key] || 0;
    const siguiente = Math.max(0, Math.min(30, actual + delta));
    if (siguiente === 0) {
      delete state.carrito[key];
    } else {
      state.carrito[key] = siguiente;
    }

    const display = document.querySelector(`[data-qty-display="${CSS.escape(key)}"]`);
    if (display) display.textContent = String(siguiente);

    const minusBtn = document.querySelector(
      `[data-qty-delta="-1"][data-key="${CSS.escape(key)}"]`
    );
    if (minusBtn) minusBtn.disabled = siguiente === 0;

    actualizarResumenPedido();
  }

  function construirUrlWhatsAppPedido(numeroDestino) {
    const items = obtenerItemsCarrito();
    const entrega = obtenerEntregaActiva();
    const nombre = (document.getElementById("customer-name")?.value || "").trim();
    const nota = (document.getElementById("customer-note")?.value || "").trim();

    const lineas = [];

    if (items.length === 0) {
      lineas.push("Hola Anchimallén-Koo! Quiero consultar por disponibilidad de cervezas.");
      lineas.push(`Modalidad: ${entrega.etiqueta}`);
    } else {
      const subtotal = items.reduce((acc, it) => acc + it.subtotal, 0);
      const recargo = Number(entrega.recargo || 0);
      const totalCLP = subtotal + recargo;
      lineas.push("Hola Anchimallén-Koo! Quiero hacer este pre-pedido / consulta:");
      lineas.push("");
      items.forEach((it) => {
        lineas.push(
          `• ${it.cantidad}x ${it.beerNombre} (${it.formatoEtiqueta}) — ${formatCLP(it.subtotal)}`
        );
      });
      if (recargo > 0) {
        lineas.push(`• Recargo delivery: ${formatCLP(recargo)}`);
      }
      lineas.push("");
      lineas.push(`Total referencial: ${formatCLP(totalCLP)}`);
      lineas.push(`Entrega: ${entrega.etiqueta}`);
    }

    if (nombre) lineas.push(`Nombre / Cabaña: ${nombre}`);
    if (nota) lineas.push(`Comentario: ${nota}`);

    const texto = encodeURIComponent(lineas.join("\n"));
    const numero = numeroDestino || DATA.marca.whatsappNumero;
    return `https://wa.me/${numero}?text=${texto}`;
  }

  // =========================================================================
  // 6. Carta del Foodtruck
  // =========================================================================
  function renderFoodtruck() {
    const titleEl = document.getElementById("foodtruck-notice-title");
    const detailEl = document.getElementById("foodtruck-notice-detail");
    const beerTitleEl = document.getElementById("foodtruck-beer-title");
    const beerDetailEl = document.getElementById("foodtruck-beer-detail");
    const seasonHoursEl = document.getElementById("foodtruck-season-hours");
    const pendingBox = document.getElementById("foodtruck-pending-box");
    const pendingText = document.getElementById("foodtruck-pending-text");
    const menuEl = document.getElementById("foodtruck-menu");

    if (titleEl) titleEl.textContent = DATA.foodtruck.avisoTitulo;
    if (detailEl) detailEl.textContent = DATA.foodtruck.avisoDetalle;
    if (beerTitleEl && DATA.foodtruck.avisoCervezaTitulo) {
      beerTitleEl.textContent = DATA.foodtruck.avisoCervezaTitulo;
    }
    if (beerDetailEl && DATA.foodtruck.avisoCervezaDetalle) {
      beerDetailEl.textContent = DATA.foodtruck.avisoCervezaDetalle;
    }
    if (seasonHoursEl) seasonHoursEl.textContent = DATA.foodtruck.horarioTemporada || "";

    if (pendingBox && pendingText) {
      const avisoTexto = DATA.foodtruck.avisoPrecios || DATA.foodtruck.cartaComidaPendiente;
      if (avisoTexto) {
        pendingText.textContent = avisoTexto;
        pendingBox.hidden = false;
      } else {
        pendingBox.hidden = true;
      }
    }

    if (menuEl) {
      const categorias = DATA.foodtruck.categorias || [];
      if (categorias.length === 0) {
        menuEl.innerHTML = "";
        menuEl.hidden = true;
      } else {
        menuEl.hidden = false;
        menuEl.innerHTML = categorias
          .map(
            (cat) => `
          <section class="menu-category">
            <h2>${escapeHTML(cat.nombre)}</h2>
            <div class="menu-items">
              ${cat.items
                .map(
                  (item) => `
                <article class="menu-item">
                  <div>
                    <div class="menu-item-name">
                      <strong>${escapeHTML(item.nombre)}</strong>
                      ${item.etiqueta ? `<span class="badge">${escapeHTML(item.etiqueta)}</span>` : ""}
                    </div>
                    ${item.descripcion ? `<p>${escapeHTML(item.descripcion)}</p>` : ""}
                  </div>
                  ${typeof item.precio === "number" ? `<span class="menu-price">${formatCLP(item.precio)}</span>` : ""}
                </article>
              `
                )
                .join("")}
            </div>
          </section>
        `
          )
          .join("");
      }
    }

    renderFoodtruckInfoStrip();
  }

  function renderFoodtruckInfoStrip() {
    const strip = document.getElementById("foodtruck-info-strip");
    if (!strip) return;
    strip.innerHTML = `
      <span><strong>Horario Food Truck:</strong> 14:00 – 00:00 hrs (Ene–Mar, vacaciones de invierno, 18 sep y feriados)</span>
      <span><strong>Medios de pago:</strong> ${escapeHTML(DATA.marca.mediosDePago.join(" · "))}</span>
    `;
  }

  // =========================================================================
  // 7. Enlaces globales y eventos
  // =========================================================================
  function initFooterLinks() {
    const saludo = encodeURIComponent(
      "Hola Anchimallén-Koo! Les escribo desde su página web."
    );
    const wa = document.getElementById("footer-whatsapp");
    if (wa) {
      wa.href = `https://wa.me/${DATA.marca.whatsappNumero}?text=${saludo}`;
      const label = document.getElementById("footer-whatsapp-label");
      if (label) label.textContent = `WhatsApp (${DATA.marca.telefonoVisible})`;
    }
    const waAlt = document.getElementById("footer-whatsapp-alt");
    if (waAlt) {
      if (DATA.marca.whatsappSecundario) {
        waAlt.href = `https://wa.me/${DATA.marca.whatsappSecundario}?text=${saludo}`;
        const label = document.getElementById("footer-whatsapp-alt-label");
        if (label) label.textContent = `WhatsApp 2 (${DATA.marca.telefonoSecundarioVisible})`;
        waAlt.hidden = false;
      } else {
        waAlt.hidden = true;
      }
    }
    const altOrderBtn = document.getElementById("send-whatsapp-alt-btn");
    if (altOrderBtn) {
      if (DATA.marca.whatsappSecundario) {
        altOrderBtn.textContent = `Enviar al 2° WhatsApp (${DATA.marca.telefonoSecundarioVisible})`;
        altOrderBtn.hidden = false;
      } else {
        altOrderBtn.hidden = true;
      }
    }
    const ig = document.getElementById("footer-instagram");
    if (ig && DATA.marca.instagram) {
      ig.href = DATA.marca.instagram;
      const label = document.getElementById("footer-instagram-label");
      if (label) label.textContent = DATA.marca.instagramHandle || "Instagram";
    }
    const email = document.getElementById("footer-email");
    if (email) {
      email.href = `mailto:${DATA.marca.email}`;
      const label = document.getElementById("footer-email-label");
      if (label) label.textContent = DATA.marca.email;
    }
  }

  function bindEvents() {
    // Navegación principal (header, accesos rápidos, bottom nav)
    document.addEventListener("click", (e) => {
      const navTrigger = e.target.closest("[data-nav]");
      if (navTrigger) {
        e.preventDefault();
        cambiarVista(navTrigger.dataset.nav);
        return;
      }

      const seasonBtn = e.target.closest(".season-btn");
      if (seasonBtn) {
        state.temporada = seasonBtn.dataset.season;
        renderEstado();
        return;
      }

      const pinTrigger = e.target.closest("[data-pin-select]");
      if (pinTrigger) {
        renderPinActivo(pinTrigger.dataset.pinSelect, { enfocarMapa: true });
        return;
      }

      const layerTrigger = e.target.closest("[data-map-layer]");
      if (layerTrigger) {
        cambiarCapaMapa(layerTrigger.dataset.mapLayer);
        return;
      }

      const qtyBtn = e.target.closest("[data-qty-delta]");
      if (qtyBtn) {
        modificarCantidad(qtyBtn.dataset.key, Number(qtyBtn.dataset.qtyDelta));
      }
    });

    // Modalidad de entrega
    const deliveryContainer = document.getElementById("delivery-options");
    if (deliveryContainer) {
      deliveryContainer.addEventListener("change", (e) => {
        if (e.target.name === "delivery-mode") {
          state.entregaId = e.target.value;
          renderModalidadesEntrega();
          actualizarResumenPedido();
        }
      });
    }

    // Vaciar carrito
    const clearBtn = document.getElementById("clear-cart-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.carrito = {};
        renderCatalogo();
        actualizarResumenPedido();
        mostrarToast("Pre-pedido vaciado");
      });
    }

    // Enviar a WhatsApp (principal y secundario)
    const waBtn = document.getElementById("send-whatsapp-btn");
    if (waBtn) {
      waBtn.addEventListener("click", () => {
        const url = construirUrlWhatsAppPedido(DATA.marca.whatsappNumero);
        window.open(url, "_blank", "noopener");
      });
    }

    const waAltBtn = document.getElementById("send-whatsapp-alt-btn");
    if (waAltBtn) {
      waAltBtn.addEventListener("click", () => {
        const url = construirUrlWhatsAppPedido(DATA.marca.whatsappSecundario);
        window.open(url, "_blank", "noopener");
      });
    }

    // Botón móvil para bajar al resumen
    const jumpBtn = document.getElementById("jump-to-order-btn");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", () => {
        const panel = document.getElementById("order-panel");
        if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    // Botón para encuadrar ambos pines en el mapa
    const fitBothBtn = document.getElementById("map-fit-both");
    if (fitBothBtn) {
      fitBothBtn.addEventListener("click", () => {
        ajustarVistaAmbosPines();
      });
    }

    // Atajo desde el aviso del Foodtruck directo al pin #2 en el mapa
    const foodtruckMapBtn = document.getElementById("foodtruck-map-shortcut");
    if (foodtruckMapBtn) {
      foodtruckMapBtn.addEventListener("click", () => {
        cambiarVista("inicio", { scrollToId: "como-llegar" });
        setTimeout(() => renderPinActivo("foodtruck", { enfocarMapa: true }), 120);
      });
    }

    // Atajo desde el banner de cerveza en Foodtruck directo al pin #1 (Punto de Venta)
    const goVentaBtn = document.getElementById("ft-go-venta-btn");
    if (goVentaBtn) {
      goVentaBtn.addEventListener("click", () => {
        cambiarVista("inicio", { scrollToId: "como-llegar" });
        setTimeout(() => renderPinActivo("venta", { enfocarMapa: true }), 120);
      });
    }

    // Sincronizar cambios de hash del navegador
    window.addEventListener("hashchange", () => {
      const hash = window.location.hash.replace("#", "");
      if (hash === "como-llegar") {
        cambiarVista("inicio", { sinHash: true, scrollToId: "como-llegar" });
      } else if (["inicio", "cervezas", "foodtruck"].includes(hash)) {
        cambiarVista(hash, { sinHash: true });
      }
    });
  }

  // =========================================================================
  // 8. Sincronización opcional con Google Sheets (Apps Script Web App)
  // =========================================================================
  const SHEETS_CACHE_KEY = "ak_sheets_cache_v1";

  function aplicarDatosRemotos(payload) {
    if (!payload || typeof payload !== "object") return;
    let huboCambios = false;

    if (Array.isArray(payload.cervezas) && payload.cervezas.length > 0) {
      DATA.cervezas = payload.cervezas;
      huboCambios = true;
    }
    if (Array.isArray(payload.formatosParaServir) && payload.formatosParaServir.length > 0) {
      DATA.formatosParaServir = payload.formatosParaServir;
      huboCambios = true;
    }
    if (Array.isArray(payload.foodtruckCategorias) && payload.foodtruckCategorias.length > 0) {
      DATA.foodtruck.categorias = payload.foodtruckCategorias;
      huboCambios = true;
    }

    if (huboCambios) {
      renderCatalogo();
      renderParaServir();
      actualizarResumenPedido();
      renderFoodtruck();
    }
  }

  function cargarDatosDesdeSheets() {
    const url = (DATA.googleSheetsApiUrl || "").trim();
    if (!url) return;

    // 1. Aplicar caché local al instante (útil en zonas con mala señal)
    try {
      const cached = localStorage.getItem(SHEETS_CACHE_KEY);
      if (cached) {
        aplicarDatosRemotos(JSON.parse(cached));
      }
    } catch (_) {
      // Ignorar si localStorage no está disponible
    }

    // 2. Consultar datos frescos en segundo plano con timeout
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 6500) : null;

    fetch(url, {
      method: "GET",
      cache: "no-store",
      signal: controller ? controller.signal : undefined
    })
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((payload) => {
        aplicarDatosRemotos(payload);
        try {
          localStorage.setItem(SHEETS_CACHE_KEY, JSON.stringify(payload));
        } catch (_) {
          // Ignorar error de cuota
        }
      })
      .catch(() => {
        // Sin señal o error temporal: se mantienen los datos en caché o data.js local
      })
      .finally(() => {
        if (timeoutId) clearTimeout(timeoutId);
      });
  }

  function init() {
    renderEstado();
    initLeafletMap();
    renderPinActivo("venta", { enfocarMapa: false });
    renderCatalogo();
    renderParaServir();
    renderModalidadesEntrega();
    actualizarResumenPedido();
    renderFoodtruck();
    initFooterLinks();
    bindEvents();
    cargarDatosDesdeSheets();

    const initialHash = window.location.hash.replace("#", "");
    if (initialHash === "como-llegar") {
      cambiarVista("inicio", { sinHash: true, scrollToId: "como-llegar" });
    } else if (["inicio", "cervezas", "foodtruck"].includes(initialHash)) {
      cambiarVista(initialHash, { sinHash: true });
    } else {
      cambiarVista("inicio", { sinHash: true });
    }
  }

  init();
})();
