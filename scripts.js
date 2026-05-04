function loadComponents() {
  // This workaround loads the header and the footer,
  // and insert it into the proper divs (based on their IDs)
  // to avoid duplication across multiple pages.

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
                    <li><a href="call-for-special-sessions.html">Call for Workshops</a></li>
                    <li><a href="call-for-tutorials.html">Call for Tutorials</a></li>
                    <li><a href="call-for-doctoral-consortium.html">Doctoral Consortium</a></li>
                    <!-- <li><a href="presentation-guidelines.html">Presentation Guidelines</a></li> -->
                    <!-- <li><a href="camera-ready.html">Camera-Ready Submission</a></li> -->
                </ul>
            </li>
            <li><a href="program.html">Program</a>
                <ul class="dropdown">
                    <li><a href="program.html">Program</a></li>
                    <li><a href="keynote-speakers.html">Keynote Speakers</a></li>
                    <li><a href="tutorials.html">Tutorials</a></li>
                    <li><a href="session-chair-guidelines.html">Session Chair Guidelines</a></li>
                </ul>
            </li>
            <li><a href="registration.html">Registration</a></li>
            <li><a href="venue.html">Venue/Travel</a>
                <ul class="dropdown">
                    <li><a href="venue.html">Conference Venue</a></li>
                    <li><a href="accommodation.html">Accommodation</a></li>
                    <li><a href="information.html">Information</a></li>
                </ul>
            </li>
            <li><a href="call-for-papers.html" class="link-btn">Submit Paper</a></li>
        </ul>
    </nav>
    </header>
    `;

  footer = `
    <footer>
        <p>RIVF 2026 &nbsp;|&nbsp; December 18–20, 2026 &nbsp;|&nbsp; Hanoi, Vietnam &nbsp;|&nbsp; Hosted by VinUniversity &nbsp;|&nbsp; <a href="http://www.rivf2026.org">www.rivf2026.org</a></p>
        <p style="margin-top:0.4rem;font-size:0.8rem;">© 2026 RIVF 2026 Organizing Committee. All rights reserved.</p>
    </footer>
    `;

  document.getElementById("header").innerHTML = header;
  document.getElementById("footer").innerHTML = footer;

  // responsive menu
  document.querySelector("#menu").addEventListener("click", () => {
    document.querySelector("nav ul").classList.toggle("showmenu");
  });
}

window.onload = loadComponents;
