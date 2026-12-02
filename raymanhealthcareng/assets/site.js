/* Rayman Healthcare Nigeria - shared layout (header, nav, footer).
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
  ["index.html", "Home"],
  ["about-us.html", "About Us"],
  ["homecare.html", "Homecare"],
  ["dementia-care.html", "Dementia Care"],
  ["overnight-care.html", "Overnight Care"],
  ["respite-at-home.html", "Respite at Home"],
  ["diaspora-families.html", "Families Abroad"],
  ["testimonials.html", "Testimonials"],
  ["join-our-team.html", "Join Our Team"],
  ["contact-us.html", "Contact Us"],
];

(function () {
  const here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const navLinks = NAV.map(([href, label]) =>
    `<li><a href="${href}"${href === here ? ' class="active" aria-current="page"' : ""}>${label}</a></li>`).join("");

  const header = `
  <div class="mock-banner">MOCKUP / PROTOTYPE: content, prices and contact details are placeholders for review. Use the <b>Feedback</b> button on any page to leave comments.</div>
  <div class="topbar"><div class="wrap">
    <div class="contacts">
      <a href="${SITE.phoneHref}">📞 ${SITE.phone}</a>
      <a href="mailto:${SITE.email}" class="hide-sm">✉️ ${SITE.email}</a>
      <a href="${SITE.whatsapp}" target="_blank" rel="noopener">💬 WhatsApp us</a>
    </div>
    <div class="ng"><span class="flag" aria-hidden="true"></span> Lagos &amp; Abuja · <a href="${SITE.ukSite}" target="_blank" rel="noopener">UK site ↗</a></div>
  </div></div>
  <header class="site"><div class="wrap" style="position:relative">
    <a class="logo" href="index.html"><span class="logo-mark">R</span>
      <span class="logo-text"><strong>Rayman Healthcare</strong><span>Nigeria</span></span></a>
    <button class="nav-toggle" aria-expanded="false" aria-controls="mainnav">☰ Menu</button>
    <nav class="main" id="mainnav" aria-label="Main"><ul>${navLinks}</ul></nav>
  </div></header>`;

  const footer = `
  <section class="cta-band"><div class="wrap">
    <div><h2>Book a free home assessment</h2><p style="margin:0">Speak to a care coordinator today. No obligation, completely confidential.</p></div>
    <div class="btn-row" style="margin:0"><a class="btn light" href="contact-us.html">Make an enquiry</a>
      <a class="btn wa" href="${SITE.whatsapp}" target="_blank" rel="noopener">💬 WhatsApp</a></div>
  </div></section>
  <footer class="site"><div class="wrap">
    <div class="foot-grid">
      <div><h4>Rayman Healthcare Nigeria</h4>
        <p>Compassionate, professional home care for older adults and people living with long-term conditions across Lagos and Abuja. Part of the Rayman Group, with a sister service in the UK.</p>
        <p><span class="pill">CAC RC: TBC</span> <span class="pill">HEFAMAA: TBC</span></p></div>
      <div><h4>Services</h4><ul>
        <li><a href="homecare.html">Homecare</a></li><li><a href="dementia-care.html">Dementia Care</a></li>
        <li><a href="overnight-care.html">Overnight Care</a></li><li><a href="respite-at-home.html">Respite at Home</a></li>
        <li><a href="diaspora-families.html">Care for Families Abroad</a></li></ul></div>
      <div><h4>Company</h4><ul>
        <li><a href="about-us.html">About Us</a></li><li><a href="testimonials.html">Testimonials</a></li>
        <li><a href="join-our-team.html">Join Our Team</a></li><li><a href="contact-us.html">Contact Us</a></li>
        <li><a href="feedback.html">All mockup feedback</a></li></ul></div>
      <div><h4>Get in touch</h4><ul>
        <li>📍 ${SITE.address}</li><li>📞 <a href="${SITE.phoneHref}">${SITE.phone}</a></li>
        <li>✉️ <a href="mailto:${SITE.email}">${SITE.email}</a></li><li>🕘 ${SITE.hours}</li>
        <li style="margin-top:8px"><a href="#" onclick="return false">Instagram</a> · <a href="#" onclick="return false">Facebook</a> · <a href="${SITE.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li></ul></div>
    </div>
    <div class="foot-bottom">
      <span>© ${new Date().getFullYear()} Rayman Healthcare Nigeria (a Rayman Group company). Mockup for client review.</span>
      <span><a href="privacy.html">Privacy (NDPA 2023)</a> · <a href="cookies.html">Cookies</a> · <a href="terms.html">Terms of Service</a></span>
    </div>
  </div></footer>
  <a class="wa-float" href="${SITE.whatsapp}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">💬</a>`;

  document.body.insertAdjacentHTML("afterbegin", header);
  document.body.insertAdjacentHTML("beforeend", footer);

  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("mainnav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });

  // Mock form submissions: show a confirmation instead of sending.
  document.querySelectorAll("form.enquiry").forEach((f) => f.addEventListener("submit", (e) => {
    e.preventDefault();
    const n = f.querySelector(".notice");
    if (n) { n.style.display = "block"; n.scrollIntoView({ behavior: "smooth", block: "center" }); }
    f.reset();
  }));
})();
