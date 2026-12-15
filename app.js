// Triage state saved across steps
const triage = { area: null, severity: null };

const appEl = document.getElementById("app");
const homeHTML = appEl.innerHTML;
const btn999 = document.getElementById("btn-999") || document.querySelector(".btn-999");

// Screen 2: Red-flag safety check HTML
const redFlagHTML = `
  <section class="start-card" aria-labelledby="safety-heading">
    <p class="step-label">Step 1 of 4</p>
    <h2 id="safety-heading" class="screen-heading">First, a quick safety check</h2>
    <p class="screen-intro">Do you have any of these right now?</p>
    <ul class="redflag-list">
      <li>Chest pain or pressure</li>
      <li>Struggling to breathe</li>
      <li>Face drooping, arm weakness or slurred speech</li>
      <li>Heavy bleeding that won't stop</li>
      <li>Fainting or a fit</li>
    </ul>
    <button type="button" id="btn-redflag-yes" class="btn-primary btn-danger btn-stack">Yes, one or more</button>
    <button type="button" id="btn-redflag-no" class="btn-primary btn-stack">No, none of these</button>
    <button type="button" id="btn-redflag-back" class="btn-back">Back</button>
  </section>
`;

// Screen switching with WCAG 2.4.3 Focus Order management
function showScreen(html) {
  window.speechSynthesis?.cancel();
  appEl.innerHTML = html;
  bindHomeControls();
  appEl.focus();
}

// Screen 2: Red-flag safety check
function openRedFlagScreen() {
  showScreen(redFlagHTML);

  document.getElementById("btn-redflag-yes").addEventListener("click", () => {
    showScreen(`
      <section class="start-card urgent-card" aria-labelledby="urgent-999-heading">
        <h2 id="urgent-999-heading" class="urgent-heading">Call 999 now</h2>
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

  document.getElementById("btn-redflag-no").addEventListener("click", openAreaScreen);

  document.getElementById("btn-redflag-back").addEventListener("click", () => {
    showScreen(homeHTML);
  });
}

// Screen 3: Where is the problem? (Step 2 of 4)
function openAreaScreen() {
  const areas = [
    { id: "tummy", emoji: "🤢", label: "Tummy" },
    { id: "head", emoji: "🤕", label: "Head" },
    { id: "back-joints", emoji: "🦴", label: "Back or joints" },
    { id: "skin-rash", emoji: "🩹", label: "Skin or rash" },
    { id: "cough-throat", emoji: "😷", label: "Cough, cold or throat" },
    { id: "mental-health", emoji: "💭", label: "Feeling low or anxious" },
    { id: "other", emoji: "❓", label: "Something else or not sure", wide: true }
  ];

  const tilesHTML = areas.map((item) => `
    <button type="button" class="area-tile ${item.wide ? "area-tile--wide" : ""}" data-area="${item.id}">
      <span class="tile-emoji" aria-hidden="true">${item.emoji}</span>
      <span>${item.label}</span>
    </button>
  `).join("");

  showScreen(`
    <section class="start-card" aria-labelledby="area-heading">
      <p class="step-label">Step 2 of 4</p>
      <h2 id="area-heading" class="screen-heading">Where is the problem?</h2>
      <div class="area-grid">${tilesHTML}</div>
      <button type="button" id="btn-area-back" class="btn-back">Back</button>
    </section>
  `);

  document.querySelectorAll(".area-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      triage.area = tile.dataset.area;
      openSeverityScreen();
    });
  });

  document.getElementById("btn-area-back").addEventListener("click", openRedFlagScreen);
}

// Screen 4: How bad is it? (Step 3 of 4)
function openSeverityScreen() {
  const levels = [
    { id: "mild", title: "Mild", desc: "I can carry on with my day" },
    { id: "moderate", title: "Moderate", desc: "It's stopping me doing some things" },
    { id: "severe", title: "Severe", desc: "I can't do normal things, or it's getting worse fast" }
  ];

  const optionsHTML = levels.map((lvl) => `
    <button type="button" class="severity-btn" data-severity="${lvl.id}">
      <span class="severity-title">${lvl.title}</span>
      <span class="severity-desc">${lvl.desc}</span>
    </button>
  `).join("");

  showScreen(`
    <section class="start-card" aria-labelledby="severity-heading">
      <p class="step-label">Step 3 of 4</p>
      <h2 id="severity-heading" class="screen-heading">How bad is it?</h2>
      <div class="severity-list">${optionsHTML}</div>
      <button type="button" id="btn-severity-back" class="btn-back">Back</button>
    </section>
  `);

  document.querySelectorAll(".severity-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      triage.severity = btn.dataset.severity;
      showScreen(`
        <section class="start-card" aria-labelledby="step4-heading">
          <p class="step-label">Step 4 of 4</p>
          <h2 id="step4-heading" class="screen-heading">Your best option</h2>
          <p>Selected: <strong>${triage.area}</strong> (${triage.severity}).</p>
          <button type="button" id="btn-step4-back" class="btn-back">Back</button>
        </section>
      `);
      document.getElementById("btn-step4-back").addEventListener("click", openSeverityScreen);
    });
  });

  document.getElementById("btn-severity-back").addEventListener("click", openAreaScreen);
}

// Re-bind controls whenever the home screen is rendered
function bindHomeControls() {
  const getHelpBtn = document.getElementById("btn-get-help");
  const textSizeBtn = document.getElementById("btn-text-size");
  const readAloudBtn = document.getElementById("btn-read-aloud");
  const statusLive = document.getElementById("status-live");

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
      <section class="start-card urgent-card" aria-labelledby="emergency-title">
        <h2 id="emergency-title" class="urgent-heading">Emergency 999</h2>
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
