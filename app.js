const appEl = document.getElementById("app");
const homeHTML = appEl.innerHTML;
const btn999 = document.getElementById("btn-999") || document.querySelector(".btn-999");

// Screen 2: Red-flag safety check HTML
const redFlagHTML = `
  <section class="start-card" aria-labelledby="safety-heading">
    <p class="step-label">Step 1 of 4</p>
    <h2 id="safety-heading" class="screen-heading">First, a quick safety check</h2>
    <p>Do you have any of these right now?</p>
    <ul class="flag-list">
      <li>Chest pain or pressure</li>
      <li>Struggling to breathe</li>
      <li>Face drooping, arm weakness or slurred speech</li>
      <li>Heavy bleeding that won't stop</li>
      <li>Fainting or a fit</li>
    </ul>
    <button type="button" id="btn-redflag-yes" class="btn-primary btn-danger btn-stack">Yes, one or more</button>
    <button type="button" id="btn-redflag-no" class="btn-primary btn-stack">No, none of these</button>
    <button type="button" id="btn-redflag-back" class="btn-secondary btn-link">Back</button>
  </section>
`;

// 1. Screen switching with WCAG 2.4.3 Focus Order management
function showScreen(html) {
  window.speechSynthesis?.cancel();
  appEl.innerHTML = html;
  bindHomeControls();
  appEl.focus();
}

// Render Screen 2 and bind its 3 buttons
function openRedFlagScreen() {
  showScreen(redFlagHTML);

  // Yes -> Urgent 999 card
  document.getElementById("btn-redflag-yes").addEventListener("click", () => {
    showScreen(`
      <section class="start-card card-emergency" aria-labelledby="urgent-999-heading">
        <h2 id="urgent-999-heading">Call 999 now</h2>
        <p>These can be signs of a serious emergency.</p>
        <button type="button" id="btn-urgent-call" class="btn-primary btn-danger btn-stack">Call 999</button>
        <p id="urgent-status" class="status-note urgent-status" aria-live="polite"></p>
        <button type="button" id="btn-urgent-back" class="btn-secondary btn-full">Back</button>
      </section>
    `);

    document.getElementById("btn-urgent-call").addEventListener("click", () => {
      document.getElementById("urgent-status").textContent =
        "In a real emergency, this button would call 999. This is a prototype, so no call was made.";
    });

    document.getElementById("btn-urgent-back").addEventListener("click", openRedFlagScreen);
  });

  // No -> Screen 3 placeholder
  document.getElementById("btn-redflag-no").addEventListener("click", () => {
    showScreen(`
      <section class="start-card" aria-labelledby="step2-heading">
        <p class="step-label">Step 2 of 4</p>
        <h2 id="step2-heading" class="screen-heading">Where is the problem?</h2>
        <p>Symptom area choices will go here next.</p>
        <button type="button" id="btn-step2-back" class="btn-secondary btn-full">Back</button>
      </section>
    `);

    document.getElementById("btn-step2-back").addEventListener("click", openRedFlagScreen);
  });

  // Back -> Home
  document.getElementById("btn-redflag-back").addEventListener("click", () => {
    showScreen(homeHTML);
  });
}

// Re-bind controls whenever the home screen is rendered
function bindHomeControls() {
  const getHelpBtn = document.getElementById("btn-get-help");
  const textSizeBtn = document.getElementById("btn-text-size");
  const readAloudBtn = document.getElementById("btn-read-aloud");
  const statusLive = document.getElementById("status-live");

  // "Get help now" -> Screen 2
  if (getHelpBtn) {
    getHelpBtn.addEventListener("click", openRedFlagScreen);
  }

  // Larger text toggle (WCAG 1.4.4 Resize Text)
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

  // Read aloud via Web Speech API (en-GB, calm 0.9 speech rate)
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

// Persistent header 999 button (Visibility of system status & Error prevention)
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
