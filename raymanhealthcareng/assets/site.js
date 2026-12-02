/* Rayman Healthcare NG - shared layout (header, navigation, footer, animations).
   Content follows the "Website Content & Copywriting Guide" (developer handover, 2027 launch).
   Telephone, WhatsApp and email are still to be confirmed: update them here in one place. */
const SITE = {
  company: "Rayman Healthcare Nigeria Ltd",
  rc: "RC 10040591",
  address: "2 Dapo Solanke Close, Lekki Phase One, Lagos, Nigeria",
  website: "www.raymanhealthcareng.com",
  phone: "",          // [To be confirmed]
  whatsapp: "",       // [To be confirmed] full international number, digits only, e.g. 2348012345678
  email: "",          // [To be confirmed]
  ukSite: "https://www.raymanhealthcare.co.uk/",
  // Verify the current UK CQC profile URL before launch (see guide: implementation checks).
  cqcProfile: "https://www.cqc.org.uk/location/1-10846818288",
};
const TBC = '<span class="tbc">To be confirmed</span>';

// Guide navigation: Home | About Us (Why Choose Rayman) | Our Services | Diaspora Care |
// Hospital to Home | Professional Referrals | Careers | Contact Us (FAQs)
const NAV = [
  ["index.html", "Home"],
  ["about-us.html", "About Us", [["about-us.html", "About Us"], ["why-choose-rayman.html", "Why Choose Rayman"]]],
  ["services.html", "Our Services"],
  ["diaspora-care.html", "Diaspora Care"],
  ["hospital-to-home.html", "Hospital to Home"],
  ["professional-referrals.html", "Professional Referrals"],
  ["careers.html", "Careers"],
  ["contact.html", "Contact Us", [["contact.html", "Contact Us"], ["faqs.html", "FAQs"]]],
];

const WA_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.6L3 29l7-2.2c1.8 1 3.9 1.5 6 1.5 7 0 12.7-5.6 12.7-12.6S23 3 16 3zm0 23.1c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1 1.3 1.3-4-.3-.4c-1.1-1.7-1.7-3.6-1.7-5.7C5.4 9.8 10.2 5.1 16 5.1s10.6 4.7 10.6 10.5S21.8 26.1 16 26.1zm5.8-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2.1-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.7-.4z"/></svg>';

(function () {
  const here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const isActive = (href, sub) => href === here || (sub || []).some(([h]) => h === here);
  const navLinks = NAV.map(([href, label, sub]) => {
    const cls = isActive(href, sub) ? ' class="active" aria-current="page"' : "";
    if (!sub) return `<li><a href="${href}"${cls}>${label}</a></li>`;
    return `<li class="has-sub"><a href="${href}"${cls}>${label}</a><ul class="sub">${sub.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul></li>`;
  }).join("");
  const logo = (cls) => `<a class="${cls}" href="index.html"><img src="images/logo-rayman-ng.png" alt="Rayman Healthcare NG: Where Quality Meets Excellence" width="720" height="504"></a>`;
  const phone = SITE.phone ? `<a href="tel:${SITE.phone.replace(/[^+\d]/g, "")}">${SITE.phone}</a>` : TBC;
  const email = SITE.email ? `<a href="mailto:${SITE.email}">${SITE.email}</a>` : TBC;
  const waHref = SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}` : "contact.html#contact-details";
  const waAttrs = SITE.whatsapp ? ' target="_blank" rel="noopener"' : "";

  const header = `
  <div class="mock-banner">Design mockup for review · Telephone, WhatsApp, email and photography to be confirmed · Use <b>Feedback</b> (bottom right) to comment on any page</div>
  <div class="topbar"><div class="wrap">
    <div class="contacts">
      <span class="hide-sm">${SITE.address}</span>
      <a href="contact.html">Telephone &amp; WhatsApp: to be confirmed</a>
    </div>
    <div class="ng"><span class="flag" aria-hidden="true"></span> Global Standards. Local Care.</div>
  </div></div>
  <header class="site"><div class="wrap">
    ${logo("logo")}
    <button class="nav-toggle" aria-expanded="false" aria-controls="mainnav">Menu</button>
    <nav class="main" id="mainnav" aria-label="Main"><ul>${navLinks}<li class="cta"><a href="contact.html#assessment">Request a Care Assessment</a></li></ul></nav>
  </div></header>`;

  const footer = `
  <section class="cta-band"><div class="wrap">
    <div class="reveal"><span class="eyebrow">Your Care. Your Home. Your Choice.</span><h2>Exceptional care begins<br>with a <em>conversation.</em></h2>
      <p>Speak to our team about how we can support you or your loved one.</p></div>
    <div class="btn-row reveal" style="margin:0"><a class="btn" href="contact.html#assessment">Request a Care Assessment</a>
      <a class="btn ghost" href="diaspora-care.html">Diaspora Care</a></div>
  </div></section>
  <footer class="site"><div class="wrap">
    <div class="foot-grid">
      <div>${logo("foot-logo")}
        <p style="margin-top:24px;max-width:360px"><strong style="color:#fff">Rayman Healthcare NG: Where Quality Meets Excellence.</strong><br>Professional home healthcare and personalised care services.</p>
        <p style="max-width:360px"><strong style="color:#fff">UK Heritage. Nigerian Expertise.</strong><br>Proudly drawing on the experience of <a href="${SITE.ukSite}" target="_blank" rel="noopener">Rayman Healthcare UK</a>, a CQC-registered homecare provider in England. CQC registration applies to the UK provider only. <a href="${SITE.cqcProfile}" target="_blank" rel="noopener">UK CQC profile ↗</a></p></div>
      <div><h4>Our care</h4><ul>
        <li><a href="services.html">Our Services</a></li><li><a href="diaspora-care.html">Diaspora Care</a></li>
        <li><a href="hospital-to-home.html">Hospital to Home</a></li><li><a href="professional-referrals.html">Professional Referrals</a></li>
        <li><a href="faqs.html">FAQs</a></li></ul></div>
      <div><h4>Company</h4><ul>
        <li><a href="about-us.html">About Us</a></li><li><a href="why-choose-rayman.html">Why Choose Rayman</a></li>
        <li><a href="careers.html">Careers</a></li><li><a href="contact.html">Contact Us</a></li>
        <li><a href="feedback.html">Mockup feedback hub</a></li></ul></div>
      <div><h4>Visit our office</h4><ul>
        <li>${SITE.company}</li><li>${SITE.address}</li>
        <li>Telephone: ${phone}</li><li>WhatsApp: ${SITE.whatsapp ? `<a href="${waHref}"${waAttrs}>Message us</a>` : TBC}</li><li>Email: ${email}</li>
        <li>${SITE.website}</li></ul></div>
    </div>
    <div class="foot-bottom">
      <span>© 2027 ${SITE.company}. All rights reserved. ${SITE.rc}. &nbsp;Global Standards. Local Care.</span>
      <span><a href="privacy.html">Privacy Policy</a> &nbsp;·&nbsp; <a href="cookies.html">Cookie Policy</a> &nbsp;·&nbsp; <a href="terms.html">Terms of Service</a> &nbsp;·&nbsp; <a href="complaints.html">Complaints and Feedback</a></span>
    </div>
  </div></footer>
  <a class="wa-float" href="${waHref}"${waAttrs} aria-label="WhatsApp${SITE.whatsapp ? "" : " (number to be confirmed)"}" title="WhatsApp${SITE.whatsapp ? "" : ": number to be confirmed"}">${WA_ICON}</a>`;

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

  // Scroll reveal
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
