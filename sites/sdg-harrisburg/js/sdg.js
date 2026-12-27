// SDG Harrisburg — menu, header state, reveal-on-scroll, contact form.
(function () {
  var body = document.body;

  // mobile menu
  var btn = document.querySelector(".menu-btn");
  if (btn) {
    btn.addEventListener("click", function () {
      var open = body.classList.toggle("menu-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && body.classList.contains("menu-open")) { body.classList.remove("menu-open"); btn.setAttribute("aria-expanded", "false"); btn.focus(); }
    });
  }

  // header shadow / solid background once scrolled
  var header = document.querySelector(".site-header");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 40); }
  if (header) { onScroll(); window.addEventListener("scroll", onScroll, { passive: true }); }

  // reveal on scroll
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // contact form: this is a static site, so the form opens the visitor's
  // e-mail program with the message filled in, addressed to the church.
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var err = form.querySelector(".form-error");
      var bad = [];
      form.querySelectorAll("[required]").forEach(function (el) {
        var ok = el.value.trim() !== "" && (el.type !== "email" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim()));
        el.classList.toggle("invalid", !ok);
        if (!ok) bad.push(el);
      });
      if (bad.length) {
        var names = { fname: "First Name", lname: "Last Name", phone: "Phone", topic: "Topic", message: "Text Area", email: "Email" };
        var el0 = bad[0];
        err.textContent = (el0.type === "email" && el0.value.trim())
          ? "Email addresses should follow the format user@domain.com."   // Squarespace's own wording
          : names[el0.name] + " is required.";
        err.hidden = false;
        bad[0].focus();
        return;
      }
      err.hidden = true;
      var f = form.elements;
      var text = "Name: " + f.fname.value.trim() + " " + f.lname.value.trim() +
        "\nPhone: " + f.phone.value.trim() +
        "\nEmail: " + f.email.value.trim() +
        "\n\n" + f.message.value.trim();
      window.location.href = "mailto:info@sdgharrisburg.com?subject=" + encodeURIComponent(f.topic.value.trim()) + "&body=" + encodeURIComponent(text);
      form.querySelectorAll(".field, .send").forEach(function (el) { el.hidden = true; });
      form.querySelector(".form-thanks").hidden = false;
    });
  }
})();
