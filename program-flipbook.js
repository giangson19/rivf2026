// Viewers for the program PDFs on program.html. Both share the same controls
// (.viewer-controls: previous, a label, next) and the arrow keys.
//
// .glance: the program at a glance, one day (one landscape page) at a time.
//
// .flipbook: the tentative program as a book whose pages turn. The pages are
// real <img> elements (the library's HTML mode), so they stay sharp on
// high-density screens. Only the pages near the open spread are downloaded,
// and more follow as the reader turns. While the book is closed (front or
// back cover) it is slid half a page so the cover sits in the middle; it
// slides back as it opens. The book starts only when it is about to scroll
// into view. If the page-flip library did not load, the book is hidden and
// the PDF link above it still works.
(function () {
  function controls(box, onPrev, onNext) {
    var prev = box.querySelector('[data-act="prev"]');
    var next = box.querySelector('[data-act="next"]');
    prev.addEventListener("click", onPrev);
    next.addEventListener("click", onNext);
    box.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        onPrev();
        e.preventDefault();
      } else if (e.key === "ArrowRight") {
        onNext();
        e.preventDefault();
      }
    });
    return {
      prev: prev,
      next: next,
      label: box.querySelector(".viewer-label"),
    };
  }

  function initGlance(box) {
    var days = box.querySelectorAll(".glance-frame img");
    var narrow = window.matchMedia("(max-width: 480px)");
    var at = 0;
    var c = controls(
      box,
      function () {
        show(at - 1);
      },
      function () {
        show(at + 1);
      },
    );
    function show(i) {
      if (i < 0 || i >= days.length) return;
      at = i;
      days.forEach(function (img, k) {
        img.classList.toggle("is-current", k === i);
        img.setAttribute("aria-hidden", k === i ? "false" : "true");
      });
      c.label.textContent = narrow.matches
        ? days[i].dataset.short + " · " + (i + 1) + "/" + days.length
        : days[i].dataset.day + " · Day " + (i + 1) + " of " + days.length;
      c.prev.disabled = i === 0;
      c.next.disabled = i === days.length - 1;
    }
    // The other days are hidden until shown, so fetch them up front rather
    // than lazily the moment someone presses next.
    days.forEach(function (img) {
      img.loading = "eager";
    });
    show(0);
    narrow.addEventListener("change", function () {
      show(at);
    });
  }

  function pageUrl(pattern, n) {
    return pattern
      .replace("%02d", String(n).padStart(2, "0"))
      .replace("%d", String(n));
  }

  function initBook(box) {
    if (box.dataset.ready) return;
    box.dataset.ready = "1";
    if (!window.St || !window.St.PageFlip) {
      box.hidden = true;
      return;
    }
    var count = Number(box.dataset.count);
    var w = Number(box.dataset.width);
    var h = Number(box.dataset.height);
    var maxW = Number(box.dataset.maxWidth) || 400;
    var stage = box.querySelector(".flipbook-stage");

    var pages = [];
    var imgs = [];
    for (var i = 1; i <= count; i++) {
      var page = document.createElement("div");
      page.className = "flipbook-sheet";
      var img = document.createElement("img");
      img.alt = "Page " + i + " of " + count;
      img.decoding = "async";
      img.draggable = false;
      img.dataset.src = pageUrl(box.dataset.src, i);
      page.appendChild(img);
      stage.appendChild(page);
      pages.push(page);
      imgs.push(img);
    }

    // Load the pages around the open spread, a few ahead of the reader.
    function load(k) {
      if (k >= 0 && k < count && !imgs[k].getAttribute("src")) {
        imgs[k].src = imgs[k].dataset.src;
      }
    }
    function loadAround(i) {
      for (var k = i - 2; k < i + 8; k++) load(k);
    }
    // Resolve once the given pages are decoded, or after a short wait at
    // most, so a turn never shows a blank page and never waits long.
    function ready(list) {
      var jobs = list
        .filter(function (k) {
          return k >= 0 && k < count;
        })
        .map(function (k) {
          load(k);
          return imgs[k].decode ? imgs[k].decode().catch(function () {}) : null;
        });
      return Promise.race([Promise.all(jobs), wait(300)]);
    }
    function wait(ms) {
      return new Promise(function (r) {
        setTimeout(r, ms);
      });
    }
    loadAround(0);

    var book = new window.St.PageFlip(stage, {
      width: w,
      height: h,
      size: "stretch",
      minWidth: 240,
      maxWidth: maxW,
      minHeight: Math.round((240 * h) / w),
      maxHeight: Math.round((maxW * h) / w),
      showCover: true,
      usePortrait: true,
      mobileScrollSupport: true,
      // No moving shadows: they read as a grey band sweeping across the page.
      drawShadow: false,
      flippingTime: 650,
    });
    book.loadFromHTML(pages);

    // Buttons and arrow keys: get the next pages ready, and when the book
    // is closed, slide it back first, so sliding and turning never run at
    // the same time.
    var busy = false;
    function turn(dir) {
      if (busy) return;
      var i = book.getCurrentPageIndex();
      var landscape = book.getOrientation() === "landscape";
      if (dir > 0 && i >= count - 1) return;
      if (dir < 0 && i <= 0) return;
      busy = true;
      var slide =
        landscape &&
        ((dir > 0 && i === 0) || (dir < 0 && count % 2 === 0 && i >= count - 1));
      if (slide) stage.style.transform = "";
      var next = dir > 0 ? [i + 1, i + 2, i + 3] : [i - 1, i - 2, i - 3];
      Promise.all([ready(next), wait(slide ? 420 : 0)]).then(function () {
        if (dir > 0) book.flipNext();
        else book.flipPrev();
        setTimeout(function () {
          busy = false;
        }, 120);
      });
    }
    var c = controls(
      box,
      function () {
        turn(-1);
      },
      function () {
        turn(1);
      },
    );

    function update() {
      var i = book.getCurrentPageIndex();
      var spread =
        book.getOrientation() === "landscape" && i > 0 && i + 1 < count;
      c.label.textContent = spread
        ? "Pages " + (i + 1) + "–" + (i + 2) + " of " + count
        : "Page " + (i + 1) + " of " + count;
      c.prev.disabled = i === 0;
      c.next.disabled = i + (spread ? 2 : 1) >= count;
      loadAround(i);
    }

    // A closed book shows one page beside an empty half: slide it so that
    // page sits in the middle, and slide it back as the book opens.
    function centre(opening) {
      var block = stage.querySelector(".stf__block") || stage.firstElementChild;
      var i = book.getCurrentPageIndex();
      var shift = 0;
      if (!opening && book.getOrientation() === "landscape" && block) {
        var quarter = block.getBoundingClientRect().width / 4;
        if (i === 0) shift = -quarter;
        else if (count % 2 === 0 && i >= count - 1) shift = quarter;
      }
      stage.style.transform = shift ? "translateX(" + shift + "px)" : "";
    }

    function refresh() {
      update();
      centre(false);
    }
    book.on("init", refresh);
    book.on("flip", refresh);
    book.on("changeOrientation", refresh);
    book.on("changeState", function (e) {
      if (e.data === "user_fold") {
        centre(true);
        loadAround(book.getCurrentPageIndex());
      } else if (e.data === "read") {
        centre(false);
      }
    });
    // Only a change of width can move the book; phones fire resize when the
    // address bar shows or hides, which must not slide it.
    var lastWidth = window.innerWidth;
    window.addEventListener("resize", function () {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      centre(false);
    });
    refresh();
  }

  function start() {
    document.querySelectorAll(".viewer.glance").forEach(initGlance);
    var books = document.querySelectorAll(".viewer.flipbook");
    if (!("IntersectionObserver" in window)) {
      books.forEach(initBook);
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            initBook(e.target);
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "400px 0px" },
    );
    books.forEach(function (b) {
      io.observe(b);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
