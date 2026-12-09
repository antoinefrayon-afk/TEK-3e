(function () {
  window.__tekFocusLost = false;

  function applyTheme(mode) {
    if (mode === "light") document.body.classList.add("tek-light");
    else document.body.classList.remove("tek-light");
    const btn = document.getElementById("tekThemeBtn");
    if (btn) btn.textContent = mode === "light" ? "🌙 Sombre" : "☀️ Clair";
  }

  function showGlobalFocusAlert(reason) {
    window.__tekFocusLost = true;
    const al = document.getElementById("tekGlobalFocusAlert");
    if (al) {
      al.textContent = `⚠️ Mode Focus (${reason}) : sortie détectée ! 0 TEK accordé pour cette question.`;
      al.style.display = "block";
    }
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "TEK_FOCUS_LOST", reason }, "*");
    }
  }

  window.resetTekFocus = function () {
    window.__tekFocusLost = false;
    const al = document.getElementById("tekGlobalFocusAlert");
    if (al) al.style.display = "none";
    const localAl = document.getElementById("focusAlert");
    if (localAl) localAl.style.display = "none";
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "TEK_RESET_FOCUS" }, "*");
    }
  };

  function updateProgressBadge() {
    const sel = document.getElementById("qSelect") || document.getElementById("challengeSelect");
    const badge = document.getElementById("tekQProgress");
    if (sel && badge && sel.options.length > 0) {
      badge.textContent = `Question ${sel.selectedIndex + 1} / ${sel.options.length}`;
    }
  }

  function initThemeBtn() {
    const saved = localStorage.getItem("tek_theme") || "dark";
    applyTheme(saved);
    const controls = document.querySelector(".tek-controls");
    if (controls && !document.getElementById("tekQProgress")) {
      const sel = document.getElementById("qSelect") || document.getElementById("challengeSelect");
      if (sel) {
        const prog = document.createElement("div");
        prog.id = "tekQProgress";
        prog.className = "tek-q-progress";
        controls.insertBefore(prog, controls.firstChild);
        updateProgressBadge();
        const obs = new MutationObserver(updateProgressBadge);
        obs.observe(sel, { childList: true, attributes: true });
      }
    }
    if (controls && !document.getElementById("tekThemeBtn")) {
      const btn = document.createElement("button");
      btn.id = "tekThemeBtn";
      btn.type = "button";
      btn.className = "btn-theme-toggle";
      btn.textContent = saved === "light" ? "🌙 Sombre" : "☀️ Clair";
      btn.onclick = function () {
        const next = document.body.classList.contains("tek-light") ? "dark" : "light";
        localStorage.setItem("tek_theme", next);
        applyTheme(next);
      };
      controls.appendChild(btn);
    }

    const brand = document.querySelector(".tek-brand");
    if (brand && !brand.querySelector("img")) {
      const badge = brand.querySelector(".badge");
      brand.innerHTML = `<img src="assets/logo_tek.jpg" alt="TEK" style="height:44px;width:auto;border-radius:8px;">`;
      if (badge) brand.appendChild(badge);
    }

    // Injecter l'alerte Focus universelle en haut du module
    const shell = document.querySelector(".tek-shell");
    const topbar = document.querySelector(".tek-topbar");
    if (shell && topbar && !document.getElementById("tekGlobalFocusAlert")) {
      const al = document.createElement("div");
      al.id = "tekGlobalFocusAlert";
      al.className = "tek-global-focus-alert";
      topbar.insertAdjacentElement("afterend", al);
    }

    // Réinitialiser le drapeau focus à chaque changement de question
    const qText = document.getElementById("questionText");
    if (qText) {
      let lastQ = qText.innerHTML;
      new MutationObserver(() => {
        if (qText.innerHTML !== lastQ) {
          lastQ = qText.innerHTML;
          window.resetTekFocus();
          updateProgressBadge();
        }
      }).observe(qText, { childList: true, subtree: true, characterData: true });
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) showGlobalFocusAlert("changement d'onglet");
  });
  if (window.parent === window) {
    window.addEventListener("blur", function () {
      setTimeout(function () {
        if (!document.hasFocus()) showGlobalFocusAlert("perte de focus");
      }, 80);
    });
    document.documentElement.addEventListener("mouseleave", function (e) {
      if (e.relatedTarget !== null) return;
      if (e.clientY > 0 && e.clientX > 0 && e.clientX < window.innerWidth && e.clientY < window.innerHeight) return;
      showGlobalFocusAlert("curseur sorti de la fenêtre");
    });
  }
  window.addEventListener("message", function (e) {
    if (e.data && e.data.type === "TEK_FOCUS_LOST") {
      showGlobalFocusAlert(e.data.reason || "sortie de la fenêtre");
    }
  });
  window.addEventListener("storage", function (e) {
    if (e.key === "tek_theme") applyTheme(e.newValue || "dark");
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initThemeBtn);
  } else {
    initThemeBtn();
  }
})();
