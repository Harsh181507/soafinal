/* SOA Estate — site behaviour.
   Needs jQuery and jquery.slicknav. Uses slick only on pages that load it. */
(function ($) {
  "use strict";

  /* Header: add a class once the page is scrolled */
  var $header = $(".header-sticky");
  function onScroll() {
    $header.toggleClass("sticky-bar", $(window).scrollTop() >= 400);
  }
  $(window).on("scroll", onScroll);
  onScroll();

  /* Mobile menu */
  var $menu = $("ul#navigation");
  if ($menu.length && $.fn.slicknav) {
    $menu.slicknav({
      prependTo: ".mobile_menu",
      closedSymbol: "+",
      openedSymbol: "-",
      label: "",
      allowParentLinks: true,
      beforeOpen: function () { $("html").addClass("soa-menu-open"); },
      afterClose: function () { $("html").removeClass("soa-menu-open"); }
    });
    /* Quick contact buttons at the bottom of the phone menu */
    $(".slicknav_nav").append(
      '<li class="soa-menu-actions">' +
      '<a class="soa-menu-actions__call" href="tel:+917349999119">Call +91 73499 99119</a>' +
      '<a class="soa-menu-actions__wa" href="https://wa.me/917349999119" target="_blank" rel="noopener noreferrer">WhatsApp us</a>' +
      "</li>"
    );
  }

  /* Phone-only bar: call or ask for a quote from anywhere on the page */
  $(function () {
    if (/contact\.html$/i.test(location.pathname)) return;
    $("body").addClass("soa-has-callbar").append(
      '<nav class="soa-callbar" aria-label="Quick contact">' +
      '<a class="soa-callbar__call" href="tel:+917349999119">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>' +
      "Call us</a>" +
      '<a class="soa-callbar__quote" href="contact.html">Get a free quote</a>' +
      "</nav>"
    );
  });

  /* Logo strip carousel */
  var $brands = $(".brand-active");
  if ($brands.length && $.fn.slick) {
    $brands.slick({
      dots: false,
      infinite: true,
      autoplay: true,
      speed: 400,
      arrows: false,
      slidesToShow: 5,
      slidesToScroll: 1,
      responsive: [
        { breakpoint: 992, settings: { slidesToShow: 4 } },
        { breakpoint: 768, settings: { slidesToShow: 3 } },
        { breakpoint: 480, settings: { slidesToShow: 2 } }
      ]
    });
  }

  /* Testimonials carousel */
  var $testimonials = $(".h1-testimonial-active");
  if ($testimonials.length && $.fn.slick) {
    $testimonials.slick({
      dots: true,
      infinite: true,
      speed: 800,
      autoplay: true,
      autoplaySpeed: 6000,
      arrows: false,
      slidesToShow: 1,
      slidesToScroll: 1
    });
  }

  /* Background images set with data-background="..." */
  $("[data-background]").each(function () {
    $(this).css("background-image", "url(" + $(this).attr("data-background") + ")");
  });

  /* Hero video: show the poster first, fetch the video only once the page has loaded,
     and skip it for data-saver, slow connections and reduced-motion users */
  $(window).on("load", function () {
    var video = document.querySelector(".bg-video");
    var source = video && video.querySelector("source[data-src]");
    if (!source) return;
    var conn = navigator.connection || {};
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "") || reduce) return;
    source.src = source.getAttribute("data-src");
    source.removeAttribute("data-src");
    video.load();
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  });

  /* WhatsApp floating button (bottom right) */
  $(function () {
    var url = "https://wa.me/917349999119?text=" +
      encodeURIComponent("Hello SOA, I am interested in your services");
    $("body").append(
      '<a href="' + url + '" class="whatsapp-float" target="_blank" rel="noopener noreferrer" aria-label="Chat with SOA Estate on WhatsApp">' +
      '<span class="whatsapp-pulse" aria-hidden="true"></span>' +
      '<svg class="whatsapp-icon" viewBox="0 0 448 512" aria-hidden="true" focusable="false">' +
      '<path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>' +
      "</svg>" +
      '<span class="whatsapp-tooltip">Chat with us</span>' +
      "</a>"
    );
  });
})(jQuery);
