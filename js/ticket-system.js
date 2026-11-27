// =====================================================
// OCEAN SEAFOOD - FILE: js/ticket-system.js
// He thong luot choi game cau ca:
// - Moi ngay duoc 1 luot mien phi
// - Choi het 1 van (thang/thua deu tinh) -> tru 1 luot
// - Cu sau 5 NGAY LIEN TIEP mo trang -> cong them 1 luot du tru
// - Bo 1 ngay khong mo trang -> chuoi ngay reset ve 0
// Nap TRUOC fishing-game.js, vi fishing-game.js se goi ham o day
// =====================================================

(function () {
  var STATE_KEY = "oceanSeafoodTicketState";
  var STREAK_TARGET = 5;

  function getToday() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); // chi so sanh theo ngay, khong tinh gio
  }

  function daysBetween(dateStrA, dateStrB) {
    var a = new Date(dateStrA.replace(/-/g, "/"));
    var b = new Date(dateStrB.replace(/-/g, "/"));
    return Math.round((b - a) / 86400000);
  }

  function loadState() {
    var raw;
    try { raw = JSON.parse(localStorage.getItem(STATE_KEY)); } catch (e) { raw = null; }
    if (!raw) {
      raw = { lastVisitDate: null, streakDays: 0, bonusTickets: 0, usedFreeToday: false, lastPlayDate: null };
    }
    return raw;
  }

  function saveState(state) {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  }

  // Goi 1 lan khi trang vua tai: cap nhat chuoi ngay va luot mien phi theo ngay hien tai
  function syncDaily() {
    var state = loadState();
    var today = getToday();

    if (state.lastVisitDate !== today) {
      var gap = state.lastVisitDate ? daysBetween(state.lastVisitDate, today) : 1;

      if (gap === 1) {
        // Dung mo lai dung 1 ngay sau -> chuoi tiep tuc
        state.streakDays += 1;
      } else {
        // Bo cach 1 ngay tro len (hoac lan dau mo) -> chuoi reset, tinh lai tu ngay nay
        state.streakDays = 1;
      }

      // Du 5 ngay lien tiep thi cong 1 luot du tru, roi tru chuoi ve 0 de tinh vong moi
      if (state.streakDays >= STREAK_TARGET) {
        state.bonusTickets += 1;
        state.streakDays = 0;
      }

      state.lastVisitDate = today;
      state.usedFreeToday = (state.lastPlayDate === today); // giu nguyen neu da choi dung hom nay roi (vd mo lai tab)
      saveState(state);
    }
    return state;
  }

  function getAvailableTickets() {
    var state = loadState();
    var today = getToday();
    var freeLeft = (state.lastPlayDate === today) ? 0 : 1;
    return freeLeft + state.bonusTickets;
  }

  // Tru 1 luot: uu tien dung luot mien phi trong ngay truoc, het thi dung luot du tru
  function consumeTicket() {
    var state = loadState();
    var today = getToday();

    if (state.lastPlayDate !== today) {
      state.lastPlayDate = today;   // dung luot mien phi hom nay
    } else if (state.bonusTickets > 0) {
      state.bonusTickets -= 1;      // da dung luot mien phi roi, tru vao du tru
    } else {
      return false; // het luot, khong cho choi
    }
    saveState(state);
    return true;
  }

  function getStreakInfo() {
    var state = loadState();
    return { streakDays: state.streakDays, bonusTickets: state.bonusTickets, daysLeft: STREAK_TARGET - state.streakDays };
  }

  // Xuat ra pham vi toan cuc de fishing-game.js su dung
  window.TicketSystem = {
    sync: syncDaily,
    getAvailable: getAvailableTickets,
    consume: consumeTicket,
    getStreakInfo: getStreakInfo
  };

  document.addEventListener("DOMContentLoaded", function () {
    if (!document.getElementById("ticket-badge")) return; // khong phai trang co he thong luot choi
    syncDaily();
    renderTicketUI();
  });

  function renderTicketUI() {
    var badge = document.getElementById("ticket-badge");
    var streakText = document.getElementById("ticket-streak");
    var startBtn = document.getElementById("game-start-btn");
    if (!badge) return;

    var available = getAvailableTickets();
    var streak = getStreakInfo();

    badge.classList.toggle("ticket-empty", available <= 0);
    badge.textContent = "🎫 Lượt chơi còn lại: " + available;

    if (streakText) {
      streakText.innerHTML = available > 0
        ? "Chơi chuỗi <strong>" + streak.streakDays + "/" + STREAK_TARGET + " ngày</strong> liên tiếp để nhận thêm 1 lượt dự trữ!"
        : "Bạn đã hết lượt hôm nay. Quay lại vào ngày mai, hoặc duy trì chuỗi ghé thăm <strong>" + streak.daysLeft + " ngày nữa</strong> để nhận thêm lượt dự trữ.";
    }

    if (startBtn) {
      startBtn.disabled = available <= 0;
      startBtn.textContent = available > 0 ? "Bắt đầu săn ưu đãi (60s)" : "Đã hết lượt hôm nay";
    }
  }

  window.renderTicketUI = renderTicketUI; // de fishing-game.js goi lai sau khi choi xong 1 van
})();