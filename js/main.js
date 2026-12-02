(function () {
  "use strict";

  var CONFIG = window.LA_SENAL;
  if (!CONFIG) return;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return (root || document).querySelectorAll(sel); };

  var IMAGES = "assets/images/";
  var DAYS_ES = ["", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
  var DAYS_LD = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function toDial(number) {
    var digits = String(number || "").replace(/[^\d+]/g, "");
    if (!digits) return "";
    if (digits.charAt(0) === "+") return digits.slice(1);
    if (digits.length === 9) return "34" + digits; // España
    return digits;
  }

  function mapsBase() {
    var q = encodeURIComponent(CONFIG.business.mapsQuery);
    return {
      search: "https://www.google.com/maps/search/?api=1&query=" + q,
      directions: "https://www.google.com/maps/dir/?api=1&destination=" + q
    };
  }

  function externalise(link) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }

  var maps = mapsBase();

  $$("[data-maps-link]").forEach(function (a) {
    a.href = maps.directions;
    externalise(a);
  });
  $$("[data-maps-search]").forEach(function (a) {
    a.href = maps.search;
    externalise(a);
  });

  $$("[data-bind='postal']").forEach(function (node) {
    if (CONFIG.business.postalLine) node.textContent = CONFIG.business.postalLine;
  });

  var proposal = $(".proposal");
  if (proposal) {
    if (CONFIG.proposal && CONFIG.proposal.active === false) {
      proposal.remove();
    } else if (CONFIG.proposal && CONFIG.proposal.label) {
      var proposalText = $(".proposal__text", proposal);
      if (proposalText) proposalText.textContent = CONFIG.proposal.label;
    }
  }

  var reviewsLink = $("#reviews-link");
  var reviewsNote = $("#reviews-note");
  if (reviewsLink) {
    var reviews = CONFIG.reviews || {};
    var verifiedReviews = reviews.status === "verified" && reviews.url;
    reviewsLink.href = verifiedReviews ? reviews.url : maps.search;
    externalise(reviewsLink);
    reviewsLink.setAttribute(
      "aria-label",
      "Buscar opiniones en Google. " + (verifiedReviews
        ? "Abre la ficha del negocio en una pestaña nueva."
        : "Abre una búsqueda de Google Maps en una pestaña nueva.")
    );
    if (reviewsNote) {
      reviewsNote.textContent = verifiedReviews
        ? " · abre la ficha del negocio en Google."
        : " · abre una búsqueda, no la ficha del negocio.";
    }
  }

  var phone = CONFIG.phone || {};
  var phoneDial = toDial(phone.display);
  var phoneIsVerified = phone.status === "verified" && !!phoneDial;

  var phoneShort = $("#phone-display");
  var phoneShortNote = $("#phone-note");

  if (phoneShort) {
    phoneShort.textContent = phone.display || phoneShort.textContent;
    if (phoneIsVerified) {
      var shortLink = el("a", "fact__value", phone.display);
      shortLink.href = "tel:+" + phoneDial;
      phoneShort.replaceWith(shortLink);
      if (phoneShortNote) phoneShortNote.textContent = "Confirmado por el establecimiento";
    } else if (phoneShortNote && phone.note) {
      phoneShortNote.textContent = phone.note;
    }
  }

  var phoneLong = $("#phone-contact");
  var phoneLongNote = $("#phone-contact-note");

  if (phoneLong) {
    phoneLong.textContent = phone.display || phoneLong.textContent;
    if (phoneIsVerified) {
      var longLink = el("a", "contact__phone", phone.display);
      longLink.href = "tel:+" + phoneDial;
      phoneLong.replaceWith(longLink);
      if (phoneLongNote) {
        phoneLongNote.textContent = "Puedes llamar directamente desde el móvil.";
      }
    }
  }

  var menuCall = $("#menu-call");
  var menuCallNote = $("#phone-caveat");

  if (menuCall) {
    if (phoneDial) {
      menuCall.href = "tel:+" + phoneDial;
      menuCall.setAttribute(
        "aria-label",
        "Llamar al " + phone.display + (phoneIsVerified ? "" : ". Número publicado, sin confirmar.")
      );
    } else {
      menuCall.hidden = true;
    }
    if (menuCallNote && phone.display) {
      menuCallNote.textContent = phone.display + (phoneIsVerified
        ? " · número confirmado."
        : " · número publicado, sin confirmar.");
    }
  }

  var wa = CONFIG.whatsapp || {};
  var waSlot = $("#whatsapp-slot");
  var waDial = toDial(wa.number);
  if (waSlot && wa.status === "verified" && waDial) {
    var waLink = el("a", "btn btn--solid", "Escribir por WhatsApp");
    waLink.href = "https://wa.me/" + waDial +
      (wa.message ? "?text=" + encodeURIComponent(wa.message) : "");
    externalise(waLink);
    waSlot.appendChild(waLink);
  }

  /* ---------- Horario: lista, resumen de la portada y «abierto ahora» ---------- */

  var hours = CONFIG.hours || {};
  var hoursDays = Array.isArray(hours.days) ? hours.days : [];
  var hoursList = $("#hours-list");
  var hoursBadge = $("#hours-badge");
  var hoursRows = [];

  if (hoursList && hoursDays.length) {
    var hoursFrag = document.createDocumentFragment();
    hoursDays.forEach(function (row) {
      var wrap = el("div", "hours__row");
      wrap.appendChild(el("dt", "", row.day));
      wrap.appendChild(el("dd", "", row.value));
      hoursRows.push(wrap);
      hoursFrag.appendChild(wrap);
    });
    hoursList.textContent = "";
    hoursList.appendChild(hoursFrag);
  }
  if (hoursBadge) {
    hoursBadge.textContent = hours.status === "verified"
      ? "Confirmado por el local"
      : "Publicado · sin confirmar";
  }

  function parseHM(text) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(text || ""));
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  }

  function formatHM(minutes) {
    var total = minutes === 1440 ? 1440 : minutes % 1440;
    var h = Math.floor(total / 60);
    var mm = total % 60;
    return h + ":" + (mm < 10 ? "0" : "") + mm;
  }

  function atHour(minutes) {
    return (Math.floor((minutes % 1440) / 60) === 1 ? "a la " : "a las ") + formatHM(minutes);
  }

  // Tabla día de la semana → tramo de apertura (null = cerrado).
  var schedule = {};
  hoursDays.forEach(function (row) {
    var open = parseHM(row.open);
    var close = parseHM(row.close);
    (row.dow || []).forEach(function (d) {
      schedule[d] = (open === null || close === null) ? null : { open: open, close: close };
    });
  });

  function clockIn(timeZone) {
    var weekdays = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
    try {
      var parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: timeZone, weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23"
      }).formatToParts(new Date());
      var got = {};
      parts.forEach(function (p) { got[p.type] = p.value; });
      if (weekdays[got.weekday]) {
        return { dow: weekdays[got.weekday], minutes: Number(got.hour) * 60 + Number(got.minute) };
      }
    } catch (error) { /* sin Intl: se usa la hora del dispositivo */ }
    var now = new Date();
    return { dow: now.getDay() === 0 ? 7 : now.getDay(), minutes: now.getHours() * 60 + now.getMinutes() };
  }

  function openState(now) {
    var today = schedule[now.dow];
    var yesterday = schedule[now.dow === 1 ? 7 : now.dow - 1];

    if (yesterday && yesterday.close < yesterday.open && now.minutes < yesterday.close) {
      return { open: true, closes: yesterday.close };
    }
    if (today && now.minutes >= today.open &&
        (today.close < today.open || now.minutes < today.close)) {
      return { open: true, closes: today.close };
    }
    for (var offset = 0; offset < 8; offset++) {
      var d = ((now.dow - 1 + offset) % 7) + 1;
      var slot = schedule[d];
      if (slot && (offset > 0 || now.minutes < slot.open)) {
        return { open: false, offset: offset, dow: d, opens: slot.open };
      }
    }
    return null;
  }

  var openNow = $("#open-now");
  var timeZone = (CONFIG.business && CONFIG.business.timeZone) || "Europe/Madrid";

  function updateOpenNow() {
    var now = clockIn(timeZone);

    hoursRows.forEach(function (row, i) {
      var isToday = (hoursDays[i].dow || []).indexOf(now.dow) !== -1;
      row.classList.toggle("is-today", isToday);
      if (isToday) row.setAttribute("aria-current", "date");
      else row.removeAttribute("aria-current");
    });

    if (!openNow) return;
    var state = openState(now);
    if (!state) { openNow.hidden = true; return; }

    var text;
    if (state.open) {
      text = "Abierto ahora · cierra " + atHour(state.closes);
    } else if (state.offset === 0) {
      text = "Cerrado ahora · abre hoy " + atHour(state.opens);
    } else if (state.offset === 1) {
      text = "Cerrado ahora · abre mañana " + atHour(state.opens);
    } else {
      text = "Cerrado ahora · abre el " + DAYS_ES[state.dow] + " " + atHour(state.opens);
    }
    if (hours.status !== "verified") text += " · según el horario publicado";

    openNow.textContent = text;
    openNow.classList.toggle("is-open", state.open);
    openNow.hidden = false;
  }

  // Resumen de la portada, derivado del mismo horario.
  var factOpen = $("#fact-open");
  var factClosed = $("#fact-closed");
  if (factOpen || factClosed) {
    var earliest = null;
    var closedNames = [];
    hoursDays.forEach(function (row) {
      var open = parseHM(row.open);
      if (open === null) closedNames.push(row.day);
      else if (earliest === null || open < earliest) earliest = open;
    });
    if (factOpen && earliest !== null) factOpen.textContent = "Abre a las " + formatHM(earliest);
    if (factClosed) {
      factClosed.textContent = closedNames.length
        ? closedNames.join(" y ") + " cerrado"
        : "Abierto todos los días";
    }
  }

  updateOpenNow();
  if (openNow || hoursRows.length) {
    setInterval(function () { if (!document.hidden) updateOpenNow(); }, 60000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) updateOpenNow(); });
  }

  /* ---------- Carta: una sola lista de platos para la carta visual y la portada ---------- */

  var dishes = Array.isArray(CONFIG.dishes) ? CONFIG.dishes : [];

  function buildPicture(dish, sizes) {
    var picture = document.createElement("picture");
    ["avif", "webp"].forEach(function (ext) {
      var source = document.createElement("source");
      source.type = "image/" + ext;
      if (dish.small && sizes) {
        source.sizes = sizes;
        source.srcset = IMAGES + dish.small.image + "." + ext + " " + dish.small.width + "w, " +
          IMAGES + dish.image + "." + ext + " " + dish.width + "w";
      } else {
        source.srcset = IMAGES + dish.image + "." + ext;
      }
      picture.appendChild(source);
    });
    var img = document.createElement("img");
    img.src = IMAGES + dish.image + ".jpg";
    img.width = dish.width;
    img.height = dish.height;
    img.loading = "lazy";
    img.decoding = "async";
    img.alt = dish.alt;
    if (dish.focus) img.style.objectPosition = dish.focus;
    picture.appendChild(img);
    return picture;
  }

  var plateGrid = $(".plates__grid");
  if (plateGrid && dishes.length) {
    var plateFrag = document.createDocumentFragment();
    dishes.filter(function (d) { return d.home; }).forEach(function (dish) {
      var li = el("li", "plate");
      li.appendChild(buildPicture(dish, "(min-width: 48rem) 33vw, 100vw"));
      plateFrag.appendChild(li);
    });
    plateGrid.textContent = "";
    plateGrid.appendChild(plateFrag);
  }

  var feature = $(".menu-feature");
  var dishList = $(".menu-list");
  if (feature && dishList && dishes.length) {
    var featured = dishes.filter(function (d) { return d.featured; })[0] || dishes[0];

    var figure = el("figure", "menu-feature__media");
    figure.appendChild(buildPicture(featured, "(min-width: 48rem) 45vw, 100vw"));
    figure.appendChild(el("figcaption", "", "Foto del local"));

    var body = el("div", "menu-feature__body");
    body.appendChild(el("p", "eyebrow", "En primer plano"));
    body.appendChild(el("h3", "", featured.name));
    body.appendChild(el("p", "menu-feature__text", featured.text));
    if (featured.meta) body.appendChild(el("p", "menu-feature__meta", featured.meta));

    feature.textContent = "";
    feature.appendChild(figure);
    feature.appendChild(body);

    var note = $(".menu-list__note", dishList);
    $$(".menu-dish", dishList).forEach(function (old) { old.remove(); });
    dishes.filter(function (d) { return d !== featured; }).forEach(function (dish) {
      var li = el("li", "menu-dish");
      var media = el("figure", "menu-dish__media menu-dish__media--" + dish.id);
      media.appendChild(buildPicture(dish));
      var text = el("div", "menu-dish__body");
      text.appendChild(el("h3", "", dish.name));
      text.appendChild(el("p", "", dish.text));
      text.appendChild(el("p", "menu-dish__meta", dish.meta || "Foto del local"));
      li.appendChild(media);
      li.appendChild(text);
      dishList.insertBefore(li, note);
    });
  }

  /* ---------- Categorías documentadas y carta real (cuando exista) ---------- */

  var menu = CONFIG.menu || {};
  var menuPanel = $(".menu-panel");
  var menuReady = $("#menu-ready");
  var documented = $("#menu-documented");

  if (documented && Array.isArray(menu.documentedCategories)) {
    var documentedFrag = document.createDocumentFragment();
    menu.documentedCategories.forEach(function (name, index) {
      var li = el("li", "menu-row");
      var num = el("span", "menu-row__num", String(index + 1).padStart(2, "0"));
      num.setAttribute("aria-hidden", "true");
      li.appendChild(num);
      li.appendChild(el("span", "menu-row__name", name));
      documentedFrag.appendChild(li);
    });
    documented.textContent = "";
    documented.appendChild(documentedFrag);
  }

  if (menuReady && menu.status === "ready" && Array.isArray(menu.categories) &&
      menu.categories.length) {
    var menuFrag = document.createDocumentFragment();
    menu.categories.forEach(function (cat) {
      var section = el("section", "menu-cat");
      section.appendChild(el("h3", "menu-cat__title", cat.name));

      var list = document.createElement("ul");
      (cat.items || []).forEach(function (item) {
        var li = el("li", "menu-item");
        li.appendChild(el("span", "menu-item__name", item.name));

        if (item.price) {
          var dots = el("span", "menu-item__dots");
          dots.setAttribute("aria-hidden", "true");
          li.appendChild(dots);
          li.appendChild(el("span", "menu-item__price", item.price));
        }
        if (item.note) li.appendChild(el("span", "note", item.note));
        list.appendChild(li);
      });

      section.appendChild(list);
      menuFrag.appendChild(section);
    });
    menuReady.textContent = "";
    menuReady.appendChild(menuFrag);
    menuReady.hidden = false;
    if (menuPanel) menuPanel.hidden = true;
  }

  /* ---------- Menú móvil ---------- */

  var mobileNav = $(".mobile-nav");
  if (mobileNav) {
    var summary = $("summary", mobileNav);
    var closeNav = function () { mobileNav.open = false; };

    mobileNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("click", function (event) {
      if (mobileNav.open && !mobileNav.contains(event.target)) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && mobileNav.open) {
        closeNav();
        if (summary) summary.focus();
      }
    });

    var desktop = window.matchMedia("(min-width: 56rem)");
    var onBreakpoint = function (event) { if (event.matches) closeNav(); };
    if (desktop.addEventListener) desktop.addEventListener("change", onBreakpoint);
    else if (desktop.addListener) desktop.addListener(onBreakpoint);
  }

  /* ---------- Sección activa en la navegación (solo portada) ---------- */

  if ("IntersectionObserver" in window) {
    var spyLinks = $$(".nav-desktop__list a[href^='#'], .mobile-nav__panel li a[href^='#']");
    var spyTargets = [];
    spyLinks.forEach(function (a) {
      var target = document.getElementById(a.getAttribute("href").slice(1));
      if (target && spyTargets.indexOf(target) === -1) spyTargets.push(target);
    });

    if (spyTargets.length) {
      var visible = [];
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var i = visible.indexOf(entry.target);
          if (entry.isIntersecting && i === -1) visible.push(entry.target);
          if (!entry.isIntersecting && i !== -1) visible.splice(i, 1);
        });
        var current = null;
        spyTargets.forEach(function (t) { if (visible.indexOf(t) !== -1) current = t; });
        spyLinks.forEach(function (a) {
          var on = current && a.getAttribute("href") === "#" + current.id;
          if (on) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
      }, { rootMargin: "-35% 0px -60% 0px" });
      spyTargets.forEach(function (t) { spy.observe(t); });
    }
  }

  /* ---------- Mapa bajo demanda ---------- */

  var map = $("[data-map]");
  var mapButton = $("#map-load");
  var mapStatus = $("#map-status");

  if (map && mapButton && CONFIG.map && CONFIG.map.enabled !== false) {
    mapButton.addEventListener("click", function () {
      var facade = $("[data-map-facade]", map);
      var src = CONFIG.map.embedBase +
        "?q=" + encodeURIComponent(CONFIG.business.mapsQuery) +
        "&z=" + (CONFIG.map.zoom || 17) +
        "&output=embed";

      map.classList.add("is-busy");
      map.setAttribute("aria-busy", "true");
      mapButton.disabled = true;
      mapButton.textContent = "Cargando mapa…";

      var frame = document.createElement("iframe");
      var settled = false;
      var timer = null;
      frame.src = src;
      frame.title = "Mapa de Google con la ubicación de " + CONFIG.business.name;
      frame.referrerPolicy = "no-referrer-when-downgrade";
      frame.setAttribute("allowfullscreen", "");

      // Un iframe de otro dominio no dispara «error» si falla la red del mapa:
      // solo «load» o nada. Por eso hay un tiempo máximo de espera.
      var fail = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        map.classList.remove("is-busy");
        map.removeAttribute("aria-busy");
        frame.remove();
        mapButton.disabled = false;
        mapButton.textContent = "Reintentar";
        if (mapStatus) {
          mapStatus.textContent =
            "No se ha podido cargar el mapa. Usa el enlace para abrirlo en Google Maps.";
        }
      };

      frame.addEventListener("load", function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        map.classList.remove("is-busy");
        map.removeAttribute("aria-busy");
        if (facade) facade.remove();
        if (mapStatus) mapStatus.textContent = "Mapa de Google cargado.";

        map.setAttribute("tabindex", "-1");
        map.focus({ preventScroll: true });
      });

      frame.addEventListener("error", fail);
      timer = setTimeout(fail, CONFIG.map.timeoutMs || 8000);

      map.appendChild(frame);
    });
  }

  /* ---------- Copiar dirección y compartir ---------- */

  var actionStatus = $("#action-status");
  var announce = function (message) { if (actionStatus) actionStatus.textContent = message; };
  var fullAddress = CONFIG.business.street + ", " +
    (CONFIG.business.postalLine || CONFIG.business.postalCode + " " + CONFIG.business.town);

  var copyButton = $("[data-copy-address]");
  if (copyButton && navigator.clipboard && navigator.clipboard.writeText) {
    copyButton.hidden = false;
    copyButton.addEventListener("click", function () {
      navigator.clipboard.writeText(fullAddress).then(function () {
        copyButton.textContent = "Dirección copiada";
        announce("Dirección copiada al portapapeles.");
        setTimeout(function () { copyButton.textContent = "Copiar dirección"; }, 2200);
      }, function () {
        announce("No se ha podido copiar la dirección.");
      });
    });
  }

  var shareButton = $("[data-share]");
  if (shareButton && navigator.share) {
    shareButton.hidden = false;
    shareButton.addEventListener("click", function () {
      navigator.share({
        title: CONFIG.business.name,
        text: CONFIG.business.name + " · " + fullAddress,
        url: location.href.split("#")[0]
      }).catch(function () { /* el usuario cancela: no es un error */ });
    });
  }

  /* ---------- Visor de fotos ---------- */

  var dialog = document.createElement("dialog");
  if (typeof dialog.showModal === "function") {
    dialog.className = "lightbox";
    dialog.setAttribute("aria-label", "Foto ampliada");

    var closeButton = el("button", "lightbox__close", "Cerrar");
    closeButton.type = "button";
    var lightboxBody = el("div", "lightbox__body");
    var lightboxCaption = el("p", "lightbox__caption");
    dialog.appendChild(closeButton);
    dialog.appendChild(lightboxBody);
    dialog.appendChild(lightboxCaption);
    document.body.appendChild(dialog);

    var openPhoto = function (picture) {
      var clone = picture.cloneNode(true);
      $$("source", clone).forEach(function (s) { if (s.sizes !== undefined) s.sizes = "92vw"; });
      var img = $("img", clone);
      img.removeAttribute("loading");
      img.removeAttribute("width");
      img.removeAttribute("height");
      img.removeAttribute("style");
      lightboxBody.textContent = "";
      lightboxBody.appendChild(clone);
      lightboxCaption.textContent = img.alt;
      dialog.showModal();
    };

    closeButton.addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () { lightboxBody.textContent = ""; });

    $$(".plate, .menu-dish__media, .menu-feature__media, .place__figure").forEach(function (box) {
      var picture = $("picture", box);
      if (!picture) return;
      var trigger = el("button", "zoom-btn");
      trigger.type = "button";
      trigger.setAttribute("aria-label", "Ampliar foto: " + $("img", picture).alt);
      trigger.addEventListener("click", function () { openPhoto(picture); });
      box.appendChild(trigger);
    });
  }

  /* ---------- Aparición suave al hacer scroll ---------- */

  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !calm) {
    var later = [];
    $$(".section__head, .plates, .place, .details, .menu-feature, .menu-dish, .menu-notes__inner, .menu-cta__inner, .frieze")
      .forEach(function (node) {
        if (node.getBoundingClientRect().top > window.innerHeight) later.push(node);
      });

    if (later.length) {
      var reveal = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          reveal.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -8% 0px" });

      later.forEach(function (node) { node.classList.add("reveal"); reveal.observe(node); });
      document.documentElement.classList.add("js-reveal");
    }
  }

  /* ---------- Datos estructurados desde la configuración ---------- */

  var ld = $("script[type='application/ld+json']");
  if (ld) {
    var business = CONFIG.business;
    var data = {
      "@context": "https://schema.org",
      "@type": "CafeOrCoffeeShop",
      name: business.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: business.street,
        addressLocality: business.town,
        addressRegion: business.region,
        postalCode: business.postalCode,
        addressCountry: business.country
      }
    };
    // Solo se publica lo verificado: nada de teléfono u horario sin confirmar.
    if (phoneIsVerified) data.telephone = "+" + phoneDial;
    if (hours.status === "verified") {
      var specs = [];
      hoursDays.forEach(function (row) {
        var open = parseHM(row.open);
        var close = parseHM(row.close);
        if (open === null || close === null) return;
        specs.push({
          "@type": "OpeningHoursSpecification",
          dayOfWeek: (row.dow || []).map(function (d) { return DAYS_LD[d]; }),
          opens: ("0" + formatHM(open)).slice(-5),
          closes: close === 1440 ? "00:00" : ("0" + formatHM(close)).slice(-5)
        });
      });
      if (specs.length) data.openingHoursSpecification = specs;
    }
    ld.textContent = "\n" + JSON.stringify(data, null, 2) + "\n";
  }

  var year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
