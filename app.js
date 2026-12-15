// Triage state saved across steps
const triage = { area: null, severity: null };
 
const appEl = document.getElementById("app");
const homeHTML = appEl.innerHTML;
const btn999 = document.getElementById("btn-999") || document.querySelector(".btn-999");
 
// Sample local services (fictional names: prototype data only)
const sampleServices = {
  "111-callback": [
    { name: "NHS 111 Urgent Clinical Callback", distance: "Phone callback", note: "Free on NHS" },
    { name: "Kingston Urgent Treatment Centre", distance: "0.8 miles", note: "Free on NHS" }
  ],
  "mental-health": [
    { name: "NHS 111 Mental Health Service (Option 2)", distance: "24/7 phone line", note: "Free on NHS" },
    { name: "Local Mental Health Crisis Cafe", distance: "0.6 miles", note: "Free on NHS" }
  ],
  gp: [
    { name: "Riverside GP Practice", distance: "0.5 miles", note: "Free on NHS" },
    { name: "NHS 111 Out-of-Hours GP Service", distance: "Phone triage", note: "Free on NHS" }
  ],
  pharmacy: [
    { name: "High Street Pharmacy", distance: "0.4 miles", note: "Free advice" },
    { name: "Market Place Pharmacy", distance: "0.7 miles", note: "Free advice" }
  ],
  "111-general": [
    { name: "NHS 111 Online & Phone Triage", distance: "24/7 support", note: "Free on NHS" },
    { name: "Kingston Urgent Treatment Centre", distance: "0.8 miles", note: "Free on NHS" }
  ]
};
 
// Decision rules (kept in one function for clarity & report appendix)
function getRecommendation(area, severity) {
  const areaLabels = {
    tummy: "tummy problem",
    head: "head symptom",
    "back-joints": "back or joint pain",
    "skin-rash": "skin or rash issue",
    "cough-throat": "cough, cold or throat symptom",
    "mental-health": "low mood or anxiety",
    other: "symptom"
  };
 
  const label = areaLabels[area] || "symptom";
 
  // 1. Mental health: never routes to UTC; Option 2 + Samaritans if severe
  if (area === "mental-health") {
    return {
      category: "mental-health",
      service: "NHS 111, option 2 (mental health)",
      extra: severity === "severe"
        ? "Need to talk right now? Call Samaritans on 116 123 (free, 24/7)."
        : null,
      reason: "You told us you are feeling low or anxious. Trained mental health staff on NHS 111 option 2 can listen and support you.",
      actionLabel: "Call NHS 111 option 2"
    };
  }
 
  // 2. Something else or not sure -> NHS 111 to be safe
  if (area === "other") {
    return {
      category: "111-general",
      service: "NHS 111",
      extra: null,
      reason: "Because you are not sure where the problem fits, NHS 111 can ask a few quick questions and guide you safely.",
      actionLabel: "Request a callback"
    };
  }
 
  // 3. Severe (any other area) -> NHS 111 callback (Margaret's scenario)
  if (severity === "severe") {
    return {
      category: "111-callback",
      service: "NHS 111 callback",
      extra: null,
      reason: `You said your ${label} is severe. NHS 111 can call you back and tell you what to do.`,
      actionLabel: "Request a callback"
    };
  }
 
  // 4. Moderate -> GP same-day appointment with out-of-hours note
  if (severity === "moderate") {
    return {
      category: "gp",
      service: "GP same-day appointment",
      extra: "If your GP is closed, use NHS 111.",
      reason: `You said your ${label} is stopping you doing some things. A GP can check you today.`,
      actionLabel: "Ask for a GP appointment"
    };
  }
 
  // 5. Mild -> Pharmacy (skin/cough/tummy) or Pharmacy / self-care (head/back)
  if (area === "head" || area === "back-joints") {
    return {
      category: "pharmacy",
      service: "Pharmacy or self-care advice",
      extra: null,
      reason: `You said your ${label} is mild. A pharmacist can suggest safe pain relief and self-care tips without an appointment.`,
      actionLabel: "Find a pharmacy"
    };
  }
 
  return {
    category: "pharmacy",
    service: "Pharmacy",
    extra: null,
    reason: `You said your ${label} is mild. A pharmacist can give quick advice in a private room, with no appointment needed.`,
    actionLabel: "Find a pharmacy"
  };
}
 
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
      openRecommendationScreen();
    });
  });
 
  document.getElementById("btn-severity-back").addEventListener("click", openAreaScreen);
}
 
// Screen 5: Your best option (Step 4 of 4)
function openRecommendationScreen() {
  const rec = getRecommendation(triage.area, triage.severity);
  const services = sampleServices[rec.category] || sampleServices["111-general"];
 
  const serviceCardsHTML = services.map((srv) => `
    <article class="service-item">
      <h4 class="service-name">${srv.name}</h4>
      <div class="service-meta">
        <span class="badge badge-open">Open now</span>
        <span class="badge badge-free">${srv.note}</span>
        <span class="badge-dist">${srv.distance}</span>
      </div>
      <div class="service-actions">
        <button type="button" class="btn-small btn-sim-call" data-service="${srv.name}">Call</button>
        <button type="button" class="btn-small btn-sim-dir" data-service="${srv.name}">Directions</button>
      </div>
    </article>
  `).join("");
 
  showScreen(`
    <section class="start-card" aria-labelledby="rec-heading">
      <p class="step-label">Step 4 of 4</p>
      <h2 id="rec-heading" class="screen-heading">Your best option</h2>
 
      <div class="rec-card">
        <h3 class="rec-service">${rec.service}</h3>
        ${rec.extra ? `<p class="rec-extra">${rec.extra}</p>` : ""}
        <div class="why-box">
          <p class="why-title">Why this?</p>
          <p class="why-text">${rec.reason}</p>
        </div>
        <button type="button" id="btn-rec-primary" class="btn-primary">${rec.actionLabel}</button>
      </div>
 
      <h3 class="services-heading">Services open near you</h3>
      <div class="service-list">${serviceCardsHTML}</div>
 
      <p id="rec-live-status" class="status-note" aria-live="polite"></p>
 
      <div class="nav-row">
        <button type="button" id="btn-start-again" class="btn-secondary btn-full">Start again</button>
        <button type="button" id="btn-rec-back" class="btn-back">Back</button>
      </div>
    </section>
  `);
 
  const liveStatus = document.getElementById("rec-live-status");
 
  // Primary action (Screen 6: consent & confirmation comes next)
  document.getElementById("btn-rec-primary").addEventListener("click", () => {
    liveStatus.textContent = `Selected: ${rec.actionLabel}. (Consent step next)`;
  });
 
  // Simulated Call & Directions buttons
  document.querySelectorAll(".btn-sim-call").forEach((btn) => {
    btn.addEventListener("click", () => {
      liveStatus.textContent = `Prototype demo: calling ${btn.dataset.service}. No real call was made.`;
    });
  });
 
  document.querySelectorAll(".btn-sim-dir").forEach((btn) => {
    btn.addEventListener("click", () => {
      liveStatus.textContent = `Prototype demo: this would open map directions to ${btn.dataset.service}.`;
    });
  });
 
  // Start again (clears triage state and returns home)
  document.getElementById("btn-start-again").addEventListener("click", () => {
    triage.area = null;
    triage.severity = null;
    showScreen(homeHTML);
  });
 
  document.getElementById("btn-rec-back").addEventListener("click", openSeverityScreen);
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
 
