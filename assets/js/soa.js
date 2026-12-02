/* SOA Estate — portfolio filters and a small photo lightbox. No dependencies. */
(function () {
  "use strict";

  /* ---------- Portfolio filters ---------- */
  function initFilters() {
    var buttons = document.querySelectorAll(".soa-filter");
    var tiles = document.querySelectorAll(".soa-masonry .soa-tile");
    if (!buttons.length || !tiles.length) return;

    function apply(cat) {
      var known = false;
      buttons.forEach(function (b) {
        var on = b.getAttribute("data-filter") === cat;
        if (on) known = true;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (!known) return apply("all");
      tiles.forEach(function (t) {
        t.hidden = !(cat === "all" || t.getAttribute("data-cat") === cat);
      });
    }

    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        var cat = b.getAttribute("data-filter");
        apply(cat);
        try {
          var url = new URL(window.location.href);
          if (cat === "all") url.searchParams.delete("cat"); else url.searchParams.set("cat", cat);
          url.hash = "gallery";
          history.replaceState(null, "", url);
        } catch (e) { /* old browser: filtering still works */ }
      });
    });

    var initial = "all";
    try { initial = new URLSearchParams(window.location.search).get("cat") || "all"; } catch (e) {}
    apply(initial);
    if (initial !== "all") {
      var gallery = document.getElementById("gallery");
      if (gallery) setTimeout(function () { gallery.scrollIntoView(); }, 50);
    }
  }

  /* ---------- Lightbox ---------- */
  function initLightbox() {
    var links = Array.prototype.slice.call(document.querySelectorAll("a[data-lightbox]"));
    if (!links.length) return;

    var box = document.createElement("div");
    box.className = "soa-lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Photo viewer");
    box.hidden = true;
    box.innerHTML =
      '<button type="button" class="soa-lightbox__close" aria-label="Close">&times;</button>' +
      '<button type="button" class="soa-lightbox__nav soa-lightbox__prev" aria-label="Previous photo">&#8249;</button>' +
      '<figure class="soa-lightbox__figure"><img alt=""><figcaption></figcaption></figure>' +
      '<button type="button" class="soa-lightbox__nav soa-lightbox__next" aria-label="Next photo">&#8250;</button>';
    document.body.appendChild(box);

    var img = box.querySelector("img");
    var cap = box.querySelector("figcaption");
    var group = [];
    var index = 0;
    var lastFocus = null;

    function visible(a) { return !a.closest("[hidden]"); }

    function show(i) {
      index = (i + group.length) % group.length;
      var a = group[index];
      var thumb = a.querySelector("img");
      img.src = a.getAttribute("href");
      img.alt = thumb ? thumb.alt : "";
      cap.textContent = (index + 1) + " / " + group.length;
      box.querySelector(".soa-lightbox__prev").hidden = group.length < 2;
      box.querySelector(".soa-lightbox__next").hidden = group.length < 2;
    }

    function open(a) {
      var name = a.getAttribute("data-lightbox");
      group = links.filter(function (l) { return l.getAttribute("data-lightbox") === name && visible(l); });
      lastFocus = document.activeElement;
      box.hidden = false;
      document.documentElement.classList.add("soa-lightbox-open");
      show(group.indexOf(a));
      box.querySelector(".soa-lightbox__close").focus();
    }

    function close() {
      box.hidden = true;
      img.removeAttribute("src");
      document.documentElement.classList.remove("soa-lightbox-open");
      if (lastFocus) lastFocus.focus();
    }

    links.forEach(function (a) {
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        open(a);
      });
    });

    box.querySelector(".soa-lightbox__close").addEventListener("click", close);
    box.querySelector(".soa-lightbox__prev").addEventListener("click", function () { show(index - 1); });
    box.querySelector(".soa-lightbox__next").addEventListener("click", function () { show(index + 1); });
    box.addEventListener("click", function (ev) { if (ev.target === box) close(); });
    document.addEventListener("keydown", function (ev) {
      if (box.hidden) return;
      if (ev.key === "Escape") close();
      else if (ev.key === "ArrowLeft") show(index - 1);
      else if (ev.key === "ArrowRight") show(index + 1);
    });
  }

  /* ---------- Highlight the current page in the menu ---------- */
  var SECTION = {
    "architecture.html": "services.html", "interior.html": "services.html",
    "construction.html": "services.html", "maintainance.html": "services.html",
    "billing.html": "services.html", "material.html": "services.html"
  };
  function initCurrentNav() {
    var page = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    var target = SECTION[page] || page;
    document.querySelectorAll("#navigation a[href], .slicknav_nav a[href]").forEach(function (a) {
      var href = (a.getAttribute("href") || "").split(/[?#]/)[0].toLowerCase();
      if (href === page || href === target) {
        a.classList.add("soa-current");
        if (href === page) a.setAttribute("aria-current", "page");
      }
    });
  }

  /* ---------- Gentle reveal on scroll ---------- */
  var REVEAL = [
    ".soa-why__card", ".soa-hub-card", ".soa-feat-card", ".soa-project", ".soa-tile",
    ".soa-svc-offer__item", ".soa-svc-step", ".soa-svc-gallery__item", ".soa-svc-other",
    ".soa-svc-cta__box", ".soa-branch", ".soa-contact__item", ".soa-team__grid > *",
    ".soa-pillars > *", ".soa-job", ".soa-intro .container > *", ".soa-brands .container",
    ".soa-facts__list li", "main section h2"
  ].join(",");
  function initReveal() {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var els = Array.prototype.slice.call(document.querySelectorAll(REVEAL)).filter(function (el) {
      return !el.closest(".soa-reveal") && !el.closest(".slick-slider");
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) {
      /* Things already on screen at load stay put; only what's below animates in */
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
      var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty("--soa-delay", Math.min(sibs % 4, 3) * 80 + "ms");
      el.classList.add("soa-reveal");
      io.observe(el);
    });
  }

  /* ---------- Quote form (contact page) ----------
     Sends leads to the same place as the popup. To send them to Excel / Google Sheets
     later, change QUOTE_ENDPOINT to that web-app URL. */
  var QUOTE_ENDPOINT = "https://soa-backend-w432.onrender.com/leaders";
  var WHATSAPP = "917349999119";

  function initQuoteForm() {
    var form = document.querySelector(".soa-quote");
    if (!form) return;
    var errorEl = form.querySelector(".soa-quote__error");
    var button = form.querySelector(".soa-quote__submit");
    var done = form.parentElement.querySelector(".soa-quote__done");

    function value(name) { return (form.elements[name].value || "").trim(); }
    function cleanPhone(p) { return p.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""); }
    function showError(msg, field) {
      errorEl.innerHTML = msg;
      errorEl.hidden = false;
      form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
      if (field) { field.setAttribute("aria-invalid", "true"); field.focus(); }
    }
    function whatsappLink(d) {
      var text = "Hello SOA, I would like a free quote.\nName: " + d.name + "\nPhone: " + d.contact +
        "\nCity: " + d.city + (d.service ? "\nService: " + d.service : "") + (d.message ? "\nProject: " + d.message : "");
      return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text);
    }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var data = {
        name: value("name"),
        contact: cleanPhone(value("phone")),
        city: value("city"),
        service: value("service"),
        message: value("message"),
        source: "contact-page"
      };
      if (!data.name) return showError("Please enter your name.", form.elements.name);
      if (!/^[6-9]\d{9}$/.test(data.contact)) return showError("Please enter a valid 10-digit mobile number.", form.elements.phone);
      if (!data.city) return showError("Please enter your city or town.", form.elements.city);
      errorEl.hidden = true;

      button.disabled = true;
      button.textContent = "Sending…";
      var ctrl = "AbortController" in window ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);

      fetch(QUOTE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: ctrl ? ctrl.signal : undefined
      })
        .then(function (res) { return res.json().catch(function () { return { success: res.ok }; }); })
        .then(function (result) {
          if (!result || result.success === false) throw new Error("not saved");
          try { localStorage.setItem("soa_popup_submitted", "1"); } catch (e) {}
          form.hidden = true;
          done.hidden = false;
          done.focus();
        })
        .catch(function () {
          showError('We couldn\'t send that just now. <a href="' + whatsappLink(data) +
            '" target="_blank" rel="noopener">Send it on WhatsApp instead</a> or call +91 73499 99119.');
          button.disabled = false;
          button.textContent = "Try again";
        })
        .then(function () { clearTimeout(timer); });
    });
  }

  function init() {
    initQuoteForm();
    initReveal();
    initCurrentNav();
    initFilters();
    initLightbox();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
