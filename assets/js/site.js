/* Gab Carpentry Solutions (Pty) Ltd website
   Copyright (c) 2026 Gab Carpentry Solutions (Pty) Ltd. All rights reserved. */

(function () {
  var WHATSAPP = "27810929720";
  var EMAIL = "gabker93@gmail.com";

  /* Mobile menu */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    var setMenu = function (open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("open", open);
      document.body.classList.toggle("menu-open", open);
    };
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) setMenu(false);
    });
  }

  /* Year in footer */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* Gallery filters */
  var filterButtons = document.querySelectorAll(".filters button");
  var items = document.querySelectorAll(".gallery figure");
  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filterButtons.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      items.forEach(function (item) {
        item.hidden = !(f === "all" || item.getAttribute("data-type") === f);
      });
    });
  });

  /* Gallery lightbox */
  var box = document.getElementById("lightbox");
  if (box && typeof box.showModal === "function") {
    var boxImg = box.querySelector("img");
    var boxCap = box.querySelector("p");
    document.querySelectorAll(".gallery button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var img = btn.querySelector("img");
        boxImg.src = img.src;
        boxImg.alt = img.alt;
        boxCap.textContent = btn.parentElement.querySelector("figcaption").textContent;
        box.showModal();
      });
    });
    box.querySelector(".close").addEventListener("click", function () { box.close(); });
    box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
  }

  /* Quote form: builds a message and opens WhatsApp or email */
  var form = document.getElementById("quote-form");
  if (form) {
    var params = new URLSearchParams(window.location.search);
    var pre = params.get("service");
    if (pre && form.service) {
      Array.prototype.forEach.call(form.service.options, function (o) {
        if (o.value.toLowerCase().indexOf(pre.toLowerCase()) === 0) form.service.value = o.value;
      });
    }

    var required = ["name", "phone", "town", "service", "details"];

    var check = function () {
      var firstBad = null;
      required.forEach(function (n) {
        var el = form.elements[n];
        var bad = !el.value.trim();
        if (n === "phone" && !bad) bad = el.value.replace(/[^0-9]/g, "").length < 9;
        el.setAttribute("aria-invalid", bad ? "true" : "false");
        if (bad && !firstBad) firstBad = el;
      });
      if (firstBad) firstBad.focus();
      return !firstBad;
    };

    required.forEach(function (n) {
      form.elements[n].addEventListener("input", function () {
        if (this.getAttribute("aria-invalid") === "true" && this.value.trim()) this.setAttribute("aria-invalid", "false");
      });
    });

    var message = function () {
      var f = form.elements;
      var lines = [
        "Hello GCS, I would like a quotation.",
        "",
        "Name: " + f.name.value.trim(),
        "Phone: " + f.phone.value.trim(),
        "Town: " + f.town.value.trim(),
        "Service: " + f.service.value
      ];
      if (f.size.value.trim()) lines.push("Room size: " + f.size.value.trim());
      lines.push("", "Details: " + f.details.value.trim());
      return lines.join("\n");
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!check()) return;
      window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(message()), "_blank", "noopener");
    });

    var emailBtn = document.getElementById("send-email");
    if (emailBtn) {
      emailBtn.addEventListener("click", function () {
        if (!check()) return;
        var subject = "Quotation request: " + form.elements.service.value;
        window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(message());
      });
    }
  }
})();
