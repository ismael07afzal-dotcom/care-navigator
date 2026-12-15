const appEl = document.getElementById("app");
const homeHTML = appEl.innerHTML;
const btn999 = document.getElementById("btn-999") || document.querySelector(".btn-999");

// 1. Screen switching with WCAG 2.4.3 Focus Order management
function showScreen(html) {
  window.speechSynthesis?.cancel();
  appEl.innerHTML = html;
  bindHomeControls();
  appEl.focus();
}

// Re-bind controls whenever the home screen is rendered
function bindHomeControls() {
  const textSizeBtn = document.getElementById("btn-text-size");
  const readAloudBtn = document.getElementById("btn-read-aloud");
  const statusLive = document.getElementById("status-live");

  // 2. Larger text toggle (WCAG 1.4.4 Resize Text)
  if (textSizeBtn) {
    const isLarge = document.body.classList.contains("large-text");
    textSizeBtn.setAttribute("aria-pressed", String(isLarge));

    textSizeBtn.addEventListener("click", () => {
      const active = document.body.classList.toggle("large-text");
      textSizeBtn.setAttribute("aria-pressed", String(active));
      if (statusLive) {
        statusLive.textContent = active ? "Larger text on" : "Larger text off";
      }
    });
  }

  // 3. Read aloud via Web Speech API (en-GB, calm 0.9 speech rate)
  if (readAloudBtn) {
    readAloudBtn.addEventListener("click", () => {
      if (!("speechSynthesis" in window)) {
        if (statusLive) statusLive.textContent = "Read aloud is not supported in this browser.";
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(appEl.innerText);
      utterance.lang = "en-GB";
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    });
  }
}

// 4. Persistent 999 button (Visibility of system status & Error prevention)
if (btn999) {
  btn999.addEventListener("click", (event) => {
    event.preventDefault();
    showScreen(`
      <section class="start-card card-emergency" aria-labelledby="emergency-title">
        <h2 id="emergency-title">Emergency 999</h2>
        <p>In a real emergency, this button would call 999. This is a prototype, so no call was made.</p>
        <button type="button" id="btn-go-back" class="btn-secondary btn-full">Go back</button>
      </section>
    `);

    document.getElementById("btn-go-back").addEventListener("click", () => {
      showScreen(homeHTML);
    });
  });
}

// Initialize controls on first load
bindHomeControls();
