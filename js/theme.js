(function () {
  "use strict";

  var REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setupSiteNav() {
    var nav = document.getElementById("site-nav");
    if (!nav) return;

    var toggle = nav.querySelector(".site-nav-toggle");
    if (toggle) {
      var closeMenu = function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      };
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      nav.querySelectorAll(".site-nav-links a").forEach(function (a) {
        a.addEventListener("click", closeMenu);
      });
      window.addEventListener("resize", function () {
        if (window.innerWidth > 1100) closeMenu();
      });
    }

    var hero = document.querySelector(".hero");
    if (hero && "IntersectionObserver" in window) {
      var visIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          nav.classList.toggle("visible", !entry.isIntersecting);
        });
      }, { rootMargin: "-60px 0px 0px 0px" });
      visIo.observe(hero);
    } else {
      nav.classList.add("visible");
    }

    var links = Array.from(nav.querySelectorAll("a[href^='#']")).filter(function (a) {
      return a.getAttribute("href").length > 1;
    });
    var sections = links
      .map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); })
      .filter(Boolean);
    if (!("IntersectionObserver" in window) || sections.length === 0) return;

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  function setupReveal() {
    if (REDUCED_MOTION || !("IntersectionObserver" in window)) return;
    var targets = document.querySelectorAll(
      ".section-header, .figure-plate, .figure-caption, " +
      ".video-plate, .carousel, .bibtex-block"
    );
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -5% 0px" });
    targets.forEach(function (t) {
      t.classList.add("reveal");
      io.observe(t);
    });
  }

  function setupBibtexCopy() {
    document.querySelectorAll(".bibtex-copy").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = document.getElementById(btn.dataset.target);
        if (!target) return;
        var text = target.innerText;
        var done = function () {
          var original = btn.textContent;
          btn.textContent = "Copied";
          btn.classList.add("copied");
          setTimeout(function () {
            btn.textContent = original;
            btn.classList.remove("copied");
          }, 1500);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(function () {});
          return;
        }
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        done();
      });
    });
  }

  function boot() {
    if (window.Chart) {
      Chart.defaults.color = "#5c5b57";
      Chart.defaults.borderColor = "rgba(20, 20, 19, 0.08)";
      Chart.defaults.font.family = '"Source Serif 4", Charter, Georgia, serif';
    }
    setupSiteNav();
    setupReveal();
    setupBibtexCopy();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
