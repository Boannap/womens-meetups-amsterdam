/*! Women's Meetups in Amsterdam: ticket widget. Paste where the widget should appear:
 *  <div class="wma-tickets" data-lang="nl" data-src="cafe-naam"></div>
 *  <script src="https://womensmeetupsinamsterdam.nl/embed.js" async></script>
 * data-lang: nl or en · data-src: a short name for your site, so we know where bookings came from.
 * No cookies, no tracking of your visitors. */
(function () {
  var BASE = { nl: "https://womensmeetupsinamsterdam.nl/nl/embed", en: "https://womensmeetupsinamsterdam.com/embed" };
  function mount(el) {
    if (el.getAttribute("data-wma-done")) return;
    el.setAttribute("data-wma-done", "1");
    var lang = el.getAttribute("data-lang") === "en" ? "en" : "nl";
    var src = (el.getAttribute("data-src") || location.hostname || "partner").replace(/[^a-z0-9-]/gi, "-").slice(0, 40);
    var f = document.createElement("iframe");
    f.src = BASE[lang] + "?src=" + encodeURIComponent(src);
    f.title = "Women's Meetups in Amsterdam";
    f.loading = "lazy";
    f.style.cssText = "width:100%;max-width:1100px;height:560px;border:0;display:block;margin:0 auto;background:transparent;";
    f.setAttribute("scrolling", "no");
    el.appendChild(f);
    window.addEventListener("message", function (e) {
      if (e.source === f.contentWindow && e.data && e.data.wmaEmbed && e.data.height) f.style.height = e.data.height + "px";
    });
  }
  function run() { var l = document.querySelectorAll(".wma-tickets"); for (var i = 0; i < l.length; i++) mount(l[i]); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
