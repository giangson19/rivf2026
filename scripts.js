function loadComponents() {
  // This workaround loads the header and the footer,
  // and insert it into the proper divs (based on their IDs)
  // to avoid duplication across multiple pages.

  // Preload the cover banner image as early as possible to avoid layout jank
  // when navigating between pages (the script is `defer`, but the link tag is
  // queued by the browser as soon as we attach it to <head>).
  if (!document.querySelector('link[data-preload="cover-banner"]')) {
    const preload = document.createElement("link");
    preload.rel = "preload";
    preload.as = "image";
    preload.href = "images/cover/banner.webp";
    preload.setAttribute("fetchpriority", "high");
    preload.dataset.preload = "cover-banner";
    document.head.appendChild(preload);
  }

  header = `
    <header>
    <nav>
        <a href="index.html">
            <div class="logo">
                <span style="font-size:1.4rem;font-weight:700;color:var(--primary);">RIVF 2026</span>
            </div>
        </a>
        <div id='menu' class='box-icon'><i class='bx bx-menu'></i></div>
        <ul class="main__ul">
            <li><a href="index.html">Home</a></li>
            <li><a href="committee.html">Committee</a></li>
            <li><a href="#">Authors</a>
                <ul class="dropdown">
                    <li><a href="call-for-papers.html">Call for Papers</a></li>
                    <li><a href="call-for-special-sessions.html">Call for Special Sessions</a></li>
                    <li><a href="call-for-tutorials.html">Call for Tutorials</a></li>
                    <li><a href="call-for-doctoral-consortium.html">Doctoral Consortium</a></li>
                    <li><a href="presentation-guidelines.html">Presentation Guidelines</a></li>
                    <li><a href="camera-ready.html">Camera-Ready Submission</a></li>
                </ul>
            </li>
            <li><a href="program.html">Program</a>
                <ul class="dropdown">
                    <li><a href="program.html">Program</a></li>
                    <li><a href="keynote-speakers.html">Keynote Speakers</a></li>
                    <li><a href="special-sessions.html">Special Sessions</a></li>
                    <li><a href="tutorials.html">Tutorials</a></li>
                    <li><a href="workshops.html">Workshops</a></li>
                    <li><a href="accepted-papers.html">Accepted Papers</a></li>
                    <li><a href="session-chair-guidelines.html">Session Chair Guidelines</a></li>
                </ul>
            </li>
            <li><a href="registration.html">Registration</a></li>
            <li><a href="call-for-sponsors.html">Call for Sponsors</a></li>
            <li><a href="venue.html">Venue/Travel</a>
                <ul class="dropdown">
                    <li><a href="venue.html">Conference Venue</a></li>
                    <li><a href="accommodation.html">Accommodation</a></li>
                    <li><a href="information.html">Information</a></li>
                </ul>
            </li>
            <li><a href="program.html" class="link-btn">Program</a></li>
        </ul>
    </nav>
    </header>
    `;

  footer = `
    <footer>
        <p>RIVF 2026 &nbsp;|&nbsp; December 18–20, 2026 &nbsp;|&nbsp; Hanoi, Vietnam &nbsp;|&nbsp; Hosted by VinUniversity &nbsp;|&nbsp; <a href="https://www.rivf2026.org">www.rivf2026.org</a></p>
        <p style="margin-top:0.4rem;font-size:0.8rem;">© 2026 RIVF 2026 Organizing Committee. All rights reserved.</p>
    </footer>
    `;

  document.getElementById("header").innerHTML = header;
  document.getElementById("footer").innerHTML = footer;

  // Detect current page (used for banner CTA + active-nav highlighting below)
  const path = window.location.pathname.split("/").pop() || "index.html";

  // Inject the cover banner at the top of <main> on every page that has one.
  // Show the "Learn More" CTA only on the home page (it scrolls to #content).
  const isHome = path === "index.html";
  const bannerHTML = `
    <div class="cover-banner">
      ${
        isHome
          ? `<a href="#content" class="cover-banner-link">`
          : `<span class="cover-banner-link">`
      }
        <img
          src="images/cover/banner.webp"
          width="9600"
          height="2500"
          loading="eager"
          fetchpriority="high"
          decoding="async"
          alt="RIVF 2026 — The 20th International Conference on Computing and Communication Technologies, December 18–20, 2026, VinUniversity, Hanoi, Vietnam"
        />
      ${isHome ? `</a>` : `</span>`}
      ${isHome ? `<a class="cover-cta" href="#content">Learn More</a>` : ``}
    </div>
  `;
  const mainEl = document.querySelector("main");
  if (mainEl && !mainEl.querySelector(".cover-banner")) {
    mainEl.insertAdjacentHTML("afterbegin", bannerHTML);
  }

  // Mark active nav item based on current page
  // Map sub-pages to their parent menu group so the parent stays highlighted
  const groupMap = {
    "call-for-papers.html": "Authors",
    "call-for-special-sessions.html": "Authors",
    "call-for-tutorials.html": "Authors",
    "call-for-doctoral-consortium.html": "Authors",
    "presentation-guidelines.html": "Authors",
    "camera-ready.html": "Authors",
    "program.html": "Program",
    "keynote-speakers.html": "Program",
    "special-sessions.html": "Program",
    "tutorials.html": "Program",
    "workshops.html": "Program",
    "workshop-v-indoorcare.html": "Program",
    "workshop-ai-safety-robotics.html": "Program",
    "accepted-papers.html": "Program",
    "accepted-papers-map.html": "Program",
    "session-chair-guidelines.html": "Program",
    "venue.html": "Venue/Travel",
    "accommodation.html": "Venue/Travel",
    "information.html": "Venue/Travel",
  };
  const groupLabel = groupMap[path];
  document.querySelectorAll("nav ul.main__ul > li").forEach((li) => {
    const topLink = li.querySelector(":scope > a");
    if (!topLink) return;
    if (topLink.classList.contains("link-btn")) return; // skip the Program CTA button
    const href = (topLink.getAttribute("href") || "").split("/").pop();
    const label = topLink.textContent.trim();
    if (href === path || (groupLabel && label === groupLabel)) {
      li.classList.add("active");
    }
    // Also mark the inner dropdown item if it matches the current page
    li.querySelectorAll("ul.dropdown a").forEach((a) => {
      if ((a.getAttribute("href") || "").split("/").pop() === path) {
        a.classList.add("active");
      }
    });
  });

  // responsive menu
  document.querySelector("#menu").addEventListener("click", () => {
    document.querySelector("nav ul").classList.toggle("showmenu");
  });
}

window.onload = loadComponents;
