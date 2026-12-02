/* Rayman Healthcare Nigeria - shared layout (header, nav, footer, animations).
   All contact details below are PLACEHOLDERS for the mockup. Update them in one place here. */
const SITE = {
  name: "Rayman Healthcare Nigeria",
  phone: "+234 800 000 0000",
  phoneHref: "tel:+2348000000000",
  whatsapp: "https://wa.me/2348000000000",
  email: "info@raymanhealthcare.ng",
  address: "[Office address TBC], Lekki Phase 1, Lagos",
  hours: "Mon–Sat 8am–6pm WAT · Care line 24/7",
  ukSite: "https://www.raymanhealthcare.co.uk/",
};

const NAV = [
  ["about-us.html", "About"],
  ["homecare.html", "Homecare"],
  ["dementia-care.html", "Dementia Care"],
  ["overnight-care.html", "Overnight Care"],
  ["respite-at-home.html", "Respite"],
  ["diaspora-families.html", "Families Abroad"],
  ["testimonials.html", "Testimonials"],
  ["join-our-team.html", "Careers"],
  ["contact-us.html", "Contact"],
];

const WA_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.6L3 29l7-2.2c1.8 1 3.9 1.5 6 1.5 7 0 12.7-5.6 12.7-12.6S23 3 16 3zm0 23.1c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1 1.3 1.3-4-.3-.4c-1.1-1.7-1.7-3.6-1.7-5.7C5.4 9.8 10.2 5.1 16 5.1s10.6 4.7 10.6 10.5S21.8 26.1 16 26.1zm5.8-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2.1-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.7-.4z"/></svg>';

(function () {
  const here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const navLinks = NAV.map(([href, label]) =>
    `<li><a href="${href}"${href === here ? ' class="active" aria-current="page"' : ""}>${label}</a></li>`).join("");
  const logo = `<a class="logo" href="index.html"><span class="logo-mark">R</span>
      <span class="logo-text"><strong>Rayman Healthcare</strong><span>Nigeria</span></span></a>`;

  const header = `
  <div class="mock-banner">Design mockup for review · Prices, registrations and contact details are placeholders · Use <b>Feedback</b> (bottom right) to comment on any page</div>
  <div class="topbar"><div class="wrap">
    <div class="contacts">
      <a href="${SITE.phoneHref}">${SITE.phone}</a>
      <a href="mailto:${SITE.email}" class="hide-sm">${SITE.email}</a>
      <a href="${SITE.whatsapp}" target="_blank" rel="noopener">WhatsApp concierge</a>
    </div>
    <div class="ng"><span class="flag" aria-hidden="true"></span> Lagos · Abuja <span class="hide-sm">&nbsp;·&nbsp; <a href="${SITE.ukSite}" target="_blank" rel="noopener">Rayman UK ↗</a></span></div>
  </div></div>
  <header class="site"><div class="wrap">
    ${logo}
    <button class="nav-toggle" aria-expanded="false" aria-controls="mainnav">Menu</button>
    <nav class="main" id="mainnav" aria-label="Main"><ul>${navLinks}<li class="cta"><a href="contact-us.html">Book assessment</a></li></ul></nav>
  </div></header>`;

  const footer = `
  <section class="cta-band"><div class="wrap">
    <div class="reveal"><span class="eyebrow">Begin with a conversation</span><h2>Book a complimentary<br><em>home assessment</em></h2>
      <p>Speak with a senior care coordinator in confidence. No obligation, and for families abroad we can meet by video call.</p></div>
    <div class="btn-row reveal" style="margin:0"><a class="btn" href="contact-us.html">Make an enquiry</a>
      <a class="btn ghost" href="${SITE.whatsapp}" target="_blank" rel="noopener">WhatsApp us</a></div>
  </div></section>
  <footer class="site"><div class="wrap">
    <div class="foot-grid">
      <div>${logo}
        <p style="margin-top:22px;max-width:340px">Premium, person-centred home care for older adults and people living with long-term conditions across Lagos and Abuja. Part of the Rayman Group, with a CQC-registered sister service in the United Kingdom.</p>
        <p><span class="pill">CAC RC: TBC</span> <span class="pill">HEFAMAA: TBC</span></p></div>
      <div><h4>Care services</h4><ul>
        <li><a href="homecare.html">Homecare</a></li><li><a href="dementia-care.html">Dementia care</a></li>
        <li><a href="overnight-care.html">Overnight care</a></li><li><a href="respite-at-home.html">Respite at home</a></li>
        <li><a href="diaspora-families.html">Families abroad</a></li></ul></div>
      <div><h4>Company</h4><ul>
        <li><a href="about-us.html">About us</a></li><li><a href="testimonials.html">Testimonials</a></li>
        <li><a href="join-our-team.html">Careers</a></li><li><a href="contact-us.html">Contact</a></li>
        <li><a href="feedback.html">Mockup feedback hub</a></li></ul></div>
      <div><h4>Get in touch</h4><ul>
        <li>${SITE.address}</li><li><a href="${SITE.phoneHref}">${SITE.phone}</a></li>
        <li><a href="mailto:${SITE.email}">${SITE.email}</a></li><li>${SITE.hours}</li>
        <li style="margin-top:12px"><a href="#" onclick="return false">Instagram</a> &nbsp;·&nbsp; <a href="#" onclick="return false">Facebook</a> &nbsp;·&nbsp; <a href="#" onclick="return false">LinkedIn</a></li></ul></div>
    </div>
    <div class="foot-bottom">
      <span>© ${new Date().getFullYear()} Rayman Healthcare Nigeria, a Rayman Group company. Design mockup.</span>
      <span><a href="privacy.html">Privacy (NDPA 2023)</a> &nbsp;·&nbsp; <a href="cookies.html">Cookies</a> &nbsp;·&nbsp; <a href="terms.html">Terms</a></span>
    </div>
  </div></footer>
  <a class="wa-float" href="${SITE.whatsapp}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${WA_ICON}</a>`;

  document.body.insertAdjacentHTML("afterbegin", header);
  document.body.insertAdjacentHTML("beforeend", footer);

  // Mobile nav
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("mainnav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
    toggle.textContent = open ? "Close" : "Menu";
  });

  // Header shadow on scroll
  const hdr = document.querySelector("header.site");
  const onScroll = () => hdr.classList.toggle("scrolled", scrollY > 60);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Scroll reveal: auto-tag key blocks, then fade them in.
  document.querySelectorAll("main .section-head, main .card, main .svc-card, main .quote, main .media, main .split > div, main .stats > div, main .trust .badge, main details.faq")
    .forEach((el) => { if (!el.closest(".reveal")) el.classList.add("reveal"); });
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach((el, i) => { el.style.transitionDelay = ((i % 4) * 80) + "ms"; io.observe(el); });
  } else items.forEach((el) => el.classList.add("in"));

  // Mock form submissions
  document.querySelectorAll("form.enquiry").forEach((f) => f.addEventListener("submit", (e) => {
    e.preventDefault();
    const n = f.querySelector(".notice");
    if (n) { n.style.display = "block"; n.scrollIntoView({ behavior: "smooth", block: "center" }); }
    f.reset();
  }));
})();
