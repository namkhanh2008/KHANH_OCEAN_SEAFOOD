// =====================================================
// OCEAN SEAFOOD - FILE: js/intro.js
// Man hinh video intro toan man hinh (hien 1 lan/tab moi)
// + con tro chuot bong bong (giu nguyen tu ban cu)
// Nap o MOI TRANG, ngay sau main.js
// =====================================================

(function () {

  var INTRO_SEEN_KEY = "oceanSeafoodIntroSeen";
  var VIDEO_PATH = "videos/intro.mp4";

  // ---------- 1. MAN HINH INTRO VIDEO (chi hien 1 lan moi tab) ----------
  function buildVideoIntro() {
    if (sessionStorage.getItem(INTRO_SEEN_KEY)) return;
    sessionStorage.setItem(INTRO_SEEN_KEY, "1");

    var overlay = document.createElement("div");
    overlay.className = "video-intro";
    overlay.innerHTML =
      '<video class="video-intro-el" id="video-intro-el" autoplay muted playsinline loop>' +
        '<source src="' + VIDEO_PATH + '" type="video/mp4">' +
      '</video>' +
      '<div class="video-intro-overlay-dark"></div>' +
      '<div class="video-intro-controls">' +
        '<button type="button" class="video-intro-sound" id="video-intro-sound">🔇 Bật âm thanh</button>' +
        '<button type="button" class="video-intro-skip" id="video-intro-skip">Bỏ qua ✕</button>' +
      '</div>';
    document.body.appendChild(overlay);
    document.body.classList.add("no-scroll");

    var videoEl = document.getElementById("video-intro-el");
    var soundBtn = document.getElementById("video-intro-sound");
    var skipBtn = document.getElementById("video-intro-skip");

    // Neu khong tim thay file video (duong dan sai, chua tai len...), bo qua man hinh intro ngay
    videoEl.addEventListener("error", closeIntro);

    soundBtn.addEventListener("click", function () {
      videoEl.muted = !videoEl.muted;
      soundBtn.textContent = videoEl.muted ? "🔇 Bật âm thanh" : "🔊 Tắt âm thanh";
    });

    skipBtn.addEventListener("click", closeIntro);

    // Video phat het 1 lan (khong lap) thi tu dong dong lai
    videoEl.addEventListener("ended", function () {
      if (!videoEl.loop) closeIntro();
    });

    function closeIntro() {
      overlay.classList.add("video-intro-out");
      document.body.classList.remove("no-scroll");
      setTimeout(function () { overlay.remove(); }, 600);
    }
  }

  // ---------- 2. CON TRO CHUOT BONG BONG (giu nguyen nhu cu) ----------
  function setupBubbleCursor() {
    if (!window.matchMedia("(hover: hover)").matches) return;

    var dot = document.createElement("div");
    dot.className = "bubble-cursor";
    document.body.appendChild(dot);

    var mouseX = 0, mouseY = 0, dotX = 0, dotY = 0, lastTrailTime = 0;

    document.addEventListener("mousemove", function (event) {
      mouseX = event.clientX; mouseY = event.clientY;
      var now = Date.now();
      if (now - lastTrailTime > 70) { lastTrailTime = now; spawnTrailBubble(mouseX, mouseY); }
    });

    function followLoop() {
      dotX += (mouseX - dotX) * 0.2;
      dotY += (mouseY - dotY) * 0.2;
      dot.style.transform = "translate(" + dotX + "px," + dotY + "px)";
      requestAnimationFrame(followLoop);
    }
    followLoop();

    document.addEventListener("mouseover", function (event) {
      if (event.target.closest("a, button, .product-card, .category-card")) dot.classList.add("bubble-cursor-big");
    });
    document.addEventListener("mouseout", function (event) {
      if (event.target.closest("a, button, .product-card, .category-card")) dot.classList.remove("bubble-cursor-big");
    });

    function spawnTrailBubble(x, y) {
      var bubble = document.createElement("span");
      bubble.className = "trail-bubble";
      bubble.style.left = x + "px"; bubble.style.top = y + "px";
      document.body.appendChild(bubble);
      setTimeout(function () { bubble.remove(); }, 900);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    buildVideoIntro();
    setupBubbleCursor();
  });
})();