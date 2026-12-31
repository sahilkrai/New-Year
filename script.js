// PERSONAL DETAILS (supports optional ?to=...&nick=... URL params for sharing)
const params = new URLSearchParams(window.location.search);
const herName = params.get("to")?.trim() || "Love of my life";
const herNickname = params.get("nick")?.trim() || "My Bubu";

document.getElementById("herName").textContent = herName;
document.getElementById("nickname").textContent = herNickname;
document.getElementById("letterName").textContent = herNickname;
document.getElementById("couponName").textContent = herName;

// REDUCED MOTION & PAUSE CONTROL
const motionToggleBtn = document.getElementById("motionToggleBtn");
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

function isMotionDisabled() {
  return reducedMotionQuery.matches || document.body.classList.contains("is-motion-paused");
}

motionToggleBtn.addEventListener("click", () => {
  const paused = document.body.classList.toggle("is-motion-paused");
  motionToggleBtn.textContent = paused ? "Play animations" : "Pause animations";
});

// FEATURE-DETECT DISCRETE DISPLAY TRANSITIONS (Firefox fallback)
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    supportsDisplayTransition = false;
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

async function hideSection(el) {
  if (el.hidden) return;
  if (canTransitionDisplay()) {
    el.hidden = true;
  } else {
    el.setAttribute("data-closing", "");
  }

  const animations = el.getAnimations();
  if (animations.length > 0) {
    await Promise.race([
      Promise.allSettled(animations.map((a) => a.finished)),
      new Promise((r) => setTimeout(r, 600)),
    ]);
  }

  if (el.hasAttribute("data-closing")) {
    el.removeAttribute("data-closing");
    el.hidden = true;
  }
}

function showSection(el) {
  el.removeAttribute("data-closing");
  el.hidden = false;
}

// ROSE BOUQUET INTRO -> MAIN CARD
const roseIntro = document.getElementById("roseIntro");
const mainCard = document.getElementById("mainCard");
const enterCardBtn = document.getElementById("enterCardBtn");

enterCardBtn.addEventListener("click", async () => {
  launchCelebration(["🌹", "❤️", "✨", "💗"]);
  await hideSection(roseIntro);
  showSection(mainCard);
});

// MULTI-PAGE NAVIGATION
const pages = Array.from(document.querySelectorAll(".page-section"));
const stepDots = Array.from(document.querySelectorAll(".step-dot"));
let currentStep = 0;

async function goToStep(targetStep) {
  if (targetStep === currentStep || targetStep < 0 || targetStep >= pages.length) return;

  const previousPage = pages[currentStep];
  const nextPage = pages[targetStep];
  currentStep = targetStep;

  stepDots.forEach((dot, idx) => {
    const active = idx === targetStep;
    dot.classList.toggle("is-active", active);
    if (active) {
      dot.setAttribute("aria-current", "step");
    } else {
      dot.removeAttribute("aria-current");
    }
  });

  await hideSection(previousPage);
  showSection(nextPage);

  if (targetStep === 4) {
    launchCelebration(["🎉", "✨", "❤️", "🥳", "💛", "🩵"]);
  }
}

stepDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const targetStep = Number(dot.dataset.step);
    if (targetStep > 0 && !isCountdownFinished()) {
      surpriseMessage.textContent = "wait a little more my love";
      return;
    }
    goToStep(targetStep);
  });
});

// CONFETTI / HEARTS CELEBRATION
const celebrationLayer = document.getElementById("celebrationLayer");

function launchCelebration(symbols = ["💗", "✨", "💛", "🩵"]) {
  if (isMotionDisabled()) return;

  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 20; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.textContent = symbols[i % symbols.length];
    piece.style.left = `${Math.random() * 96 + 2}%`;
    piece.style.animationDelay = `${Math.random() * 0.6}s`;
    piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 140}px`);
    piece.addEventListener("animationend", () => piece.remove(), { once: true });
    fragment.appendChild(piece);
  }
  celebrationLayer.appendChild(fragment);
}

// COUNTDOWN TO 2027
const newYearTime = new Date("January 1, 2027 00:00:00").getTime();
const countdownEl = document.getElementById("countdown");
const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");

function padTwo(num) {
  return String(num).padStart(2, "0");
}

let countdownInterval;
function updateCountdown() {
  const difference = newYearTime - Date.now();

  if (difference <= 0) {
    const msg = document.createElement("p");
    msg.className = "countdown-celebrate";
    msg.textContent = "🎉 Happy New Year 2027! 🎉";
    countdownEl.replaceChildren(msg);
    clearInterval(countdownInterval);
    return;
  }

  daysEl.textContent = padTwo(Math.floor(difference / (1000 * 60 * 60 * 24)));
  hoursEl.textContent = padTwo(Math.floor((difference / (1000 * 60 * 60)) % 24));
  minutesEl.textContent = padTwo(Math.floor((difference / (1000 * 60)) % 60));
  secondsEl.textContent = padTwo(Math.floor((difference / 1000) % 60));
}

updateCountdown();
countdownInterval = setInterval(updateCountdown, 1000);

const LOCK_SURPRISE_UNTIL_NEW_YEAR = true; // Set to false to preview before 2027

function isCountdownFinished() {
  if (!LOCK_SURPRISE_UNTIL_NEW_YEAR) return true;
  return newYearTime - Date.now() <= 0;
}

// PAGE 1: SURPRISE BUTTON
const surpriseBtn = document.getElementById("surpriseBtn");
const surpriseMessage = document.getElementById("surpriseMessage");

surpriseBtn.addEventListener("click", () => {
  if (!isCountdownFinished()) {
    surpriseMessage.textContent = "wait a little more my love";
    return;
  }

  surpriseMessage.textContent = "You are my favourite part of every year! ❤️";
  launchCelebration(["💗", "✨", "🐻", "🐰"]);
  setTimeout(() => goToStep(1), 850);
});

// PAGE 2: INTERACTIVE QUESTIONS
const questions = [
  {
    question: "Do you love spending time with me? 🥺",
    yes: "I knew it! You make my days so special! ❤️",
    no: "Ouch! My heart needs an emergency hug! 😂",
  },
  {
    question: "Will you make more memories with me in 2027? ✨",
    yes: "That's a promise! More adventures await! 💗",
    no: "Error 404: 'No' is not accepted! 😂",
  },
  {
    question: "Am I your favourite person? 🙈",
    yes: "You're my favourite human too! 💕",
    no: "Excuse me?! I demand an immediate recount! 😂",
  },
  {
    question: "Can I annoy you for another whole year? 😜",
    yes: "Lifetime permission granted! ❤️",
    no: "Too late! Your 2027 subscription auto-renewed! 😂",
  },
];

let currentQuestion = 0;
const questionCounter = document.getElementById("questionCounter");
const questionText = document.getElementById("questionText");
const answerMessage = document.getElementById("answerMessage");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const nextBtn = document.getElementById("nextBtn");
const toRecapBtn = document.getElementById("toRecapBtn");

function renderQuestion() {
  const item = questions[currentQuestion];
  questionCounter.textContent = `QUESTION ${currentQuestion + 1} OF ${questions.length}`;
  questionText.textContent = item.question;
  answerMessage.textContent = "";
  yesBtn.hidden = false;
  noBtn.hidden = false;
  nextBtn.hidden = true;
  toRecapBtn.hidden = true;
}

yesBtn.addEventListener("click", () => {
  answerMessage.textContent = questions[currentQuestion].yes;
  launchCelebration(["❤️", "💗", "✨"]);
  if (currentQuestion < questions.length - 1) {
    nextBtn.hidden = false;
  } else {
    toRecapBtn.hidden = false;
  }
});

noBtn.addEventListener("click", () => {
  answerMessage.textContent = questions[currentQuestion].no;
  if (currentQuestion < questions.length - 1) {
    nextBtn.hidden = false;
  } else {
    toRecapBtn.hidden = false;
  }
});

nextBtn.addEventListener("click", () => {
  currentQuestion++;
  renderQuestion();
});

toRecapBtn.addEventListener("click", () => goToStep(2));

// PAGE 3: RECAP -> LOVE LETTER
document.getElementById("toLetterBtn").addEventListener("click", () => goToStep(3));

// PAGE 4: ENVELOPE & LOVE LETTER
const envelopeBtn = document.getElementById("envelopeBtn");
const letterPaper = document.getElementById("letterPaper");

envelopeBtn.addEventListener("click", () => {
  const isOpen = !letterPaper.hidden;
  letterPaper.hidden = isOpen;
  envelopeBtn.setAttribute("aria-expanded", String(!isOpen));
  if (!isOpen) {
    launchCelebration(["💌", "❤️", "✨"]);
  }
});

document.getElementById("toFinalBtn").addEventListener("click", () => goToStep(4));

// PAGE 5: FINAL SURPRISE ACTIONS
const loveHeartBtn = document.getElementById("loveHeartBtn");
const loveHeartOverlay = document.getElementById("loveHeartOverlay");
const loveHeartStage = document.getElementById("loveHeartStage");
let heartTimer;

const loveLanguages = [
  "I love you",
  "मैं तुमसे प्यार करता हूँ",
  "अहं त्वयि स्निह्यामि",
  "मन्ने तेरे से प्यार सै",
  "আমি তোমায় ভালোবাসি",
  "Ich liebe dich",
  "Te amo",
  "Je t'aime",
  "Ti amo",
  "Eu te amo",
  "Ik hou van jou",
  "Я тебя люблю",
  "Я тебе кохаю",
  "Kocham cię",
  "Miluji tě",
  "Ľúbim ťa",
  "Szeretlek",
  "Te iubesc",
  "Σ' αγαπώ",
  "Seni seviyorum",
  "أحبك",
  "دوستت دارم",
  "אני אוהב אותך",
  "愛してる",
  "사랑해",
  "我爱你",
  "我愛你",
  "ฉันรักคุณ",
  "Anh yêu em",
  "Aku cinta kamu",
  "Saya cinta padamu",
  "Mahal kita",
  "Nakupenda",
  "Ngiyakuthanda",
  "እወድሻለሁ",
  "Jag älskar dig",
  "Jeg elsker deg",
  "Jeg elsker dig",
  "Minä rakastan sinua",
  "Ég elska þig",
  "Grá agam duit",
  "Rwy'n dy garu di",
  "Tha gaol agam ort",
  "Aloha wau iā ʻoe",
  "Aroha ahau ki a koe",
  "Mi amas vin",
  "मैं तुझसे प्यार करता हूँ",
  "ਮੈਂ ਤੁਹਾਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ",
  "मी तुझ्यावर प्रेम करतो",
  "હું તને પ્રેમ કરું છું",
  "நான் உன்னை காதலிக்கிறேன்",
  "నేను నిన్ను ప్రేమిస్తున్నాను",
  "ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ",
  "ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു",
  "ମୁଁ ତୁମକୁ ଭଲ ପାଏ",
  "মই তোমাক ভাল পাওঁ",
  "म तिमीलाई माया गर्छु",
  "میں تم سے پیار کرتا ہوں",
  "بہ چھُس ژے پےار کران",
  "हांव तुजेर मोग करतां",
  "हम अहाँ सँ प्रेम करैत छी",
];

function renderLoveHeart() {
  const fragment = document.createDocumentFragment();
  const svgNS = "http://www.w3.org/2000/svg";

  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 1000 920");
  svg.setAttribute("class", "heart-text-svg");
  svg.setAttribute("aria-hidden", "true");

  const defs = document.createElementNS(svgNS, "defs");
  const heartD =
    "M 500 230 C 440 100, 240 60, 140 160 C 40 260, 60 460, 240 620 C 360 725, 460 810, 500 860 C 540 810, 640 725, 760 620 C 940 460, 960 260, 860 160 C 760 60, 560 100, 500 230 Z";

  const outerPath = document.createElementNS(svgNS, "path");
  outerPath.setAttribute("id", "heartOuterPath");
  outerPath.setAttribute("d", heartD);
  defs.appendChild(outerPath);

  const innerPath = document.createElementNS(svgNS, "path");
  innerPath.setAttribute("id", "heartInnerPath");
  innerPath.setAttribute("d", heartD);
  defs.appendChild(innerPath);

  svg.appendChild(defs);

  const makeRingText = (pathId, phrases, className) => {
    const textEl = document.createElementNS(svgNS, "text");
    textEl.setAttribute("class", className);
    const textPath = document.createElementNS(svgNS, "textPath");
    textPath.setAttribute("href", `#${pathId}`);
    textPath.setAttribute("startOffset", "0%");
    textPath.textContent = `${phrases.join("  •  ")}  •`;
    textEl.appendChild(textPath);
    return textEl;
  };

  // Outer heart ring (~38 languages)
  const outerText = makeRingText("heartOuterPath", loveLanguages.slice(1, 39), "heart-ring-text");
  svg.appendChild(outerText);

  // Inner heart ring (remaining languages, scaled inside the outer heart)
  const innerGroup = document.createElementNS(svgNS, "g");
  innerGroup.setAttribute("transform", "translate(500, 495) scale(0.64) translate(-500, -495)");
  const innerText = makeRingText("heartInnerPath", loveLanguages.slice(39), "heart-ring-text is-inner");
  innerGroup.appendChild(innerText);
  svg.appendChild(innerGroup);

  fragment.appendChild(svg);

  const center = document.createElement("span");
  center.className = "heart-center";
  center.textContent = "I Love You ❤️";
  fragment.appendChild(center);

  loveHeartStage.replaceChildren(fragment);
}

loveHeartBtn.addEventListener("click", () => {
  clearTimeout(heartTimer);
  renderLoveHeart();
  showSection(loveHeartOverlay);
  launchCelebration(["❤️", "💗", "🌹", "✨"]);

  // ~1.6s grow animation + 5s hold = 6.6s before fading away
  const totalVisibleMs = isMotionDisabled() ? 5000 : 6600;
  heartTimer = setTimeout(() => {
    hideSection(loveHeartOverlay);
  }, totalVisibleMs);
});

let hugs = 0;
const hugCountEl = document.getElementById("hugCount");
const shareFeedback = document.getElementById("shareFeedback");

document.getElementById("hugBtn").addEventListener("click", () => {
  hugs++;
  hugCountEl.textContent = String(hugs);
  shareFeedback.textContent = `Sent ${hugs} big New Year hug${hugs === 1 ? "" : "s"}! 🤗❤️`;
  launchCelebration(["🤗", "❤️", "💗"]);
});

document.getElementById("copyLinkBtn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    shareFeedback.textContent = "Link copied! Ready to send to Bubu 💌";
  } catch {
    shareFeedback.textContent = "Copy the URL from your browser's address bar to share!";
  }
});

document.getElementById("replayBtn").addEventListener("click", () => {
  clearTimeout(heartTimer);
  currentQuestion = 0;
  renderQuestion();
  letterPaper.hidden = true;
  envelopeBtn.setAttribute("aria-expanded", "false");
  loveHeartOverlay.hidden = true;
  surpriseMessage.textContent = "";
  shareFeedback.textContent = "";
  goToStep(0);
});

// POLAROID PHOTO FALLBACK (shows emoji card if photo1..4.jpg aren't added yet)
document.querySelectorAll(".polaroid-img").forEach((img) => {
  if (img.complete && img.naturalWidth === 0) {
    img.hidden = true;
  }
  img.addEventListener("error", () => {
    img.hidden = true;
  });
});

renderQuestion();
