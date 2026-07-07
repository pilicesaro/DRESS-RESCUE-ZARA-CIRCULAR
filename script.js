/* ==========================================================
   DRESS RESCUE — Circular by Zara
   Lógica del juego. Sin frameworks. Fácil de editar:
   - Ajustar puntajes en PUNTOS_ACIERTO / PUNTOS_ERROR
   - Ajustar textos en MENSAJES_FINALES
   - Agregar/quitar prendas en PRENDAS y BASURA
   ========================================================== */

(() => {
  "use strict";

  /* ---------------- CONFIGURACIÓN EDITABLE ---------------- */
  const DURACION_JUEGO = 60;       // segundos
  const PUNTOS_ACIERTO = 10;       // puntos por prenda rescatada
  const PUNTOS_ERROR = 10;         // puntos restados por basura
  const PUNTAJE_MAXIMO = 200;      // tope de puntaje
  const VIDAS_INICIALES = 3;

  const PRENDAS = [
    { nombre: "Remera", icono: "tshirt" },
    { nombre: "Jean", icono: "jean" },
    { nombre: "Campera", icono: "campera" },
    { nombre: "Vestido", icono: "vestido" },
    { nombre: "Buzo", icono: "buzo" },
    { nombre: "Camisa", icono: "camisa" },
    { nombre: "Falda", icono: "falda" },
  ];

  const BASURA = [
    { nombre: "Bolsa", icono: "bolsa" },
    { nombre: "Tacho", icono: "tacho" },
    { nombre: "Residuo", icono: "residuo" },
  ];

  // Ilustraciones propias en línea (SVG), no emojis: siluetas simples y
  // elegantes de cada prenda/objeto, coherentes con la estética Zara.
  // Todas usan stroke="currentColor" para heredar el color desde el CSS.
  const ICONS = {
    tshirt: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><path d="M22 10 L28 10 C29.5 14 34.5 14 36 10 L42 10 L54 20 L46 28 L46 56 L18 56 L18 28 L10 20 Z"/></svg>`,
    jean: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><path d="M18 8 H46 L48 20 L44 56 H36 L33 26 L31 26 L28 56 H20 L16 20 Z"/><line x1="18" y1="16" x2="46" y2="16"/></svg>`,
    campera: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><path d="M20 10 L26 14 L32 10 L38 14 L44 10 L54 20 L47 27 L47 56 L17 56 L17 27 L10 20 Z"/><line x1="32" y1="14" x2="32" y2="56"/></svg>`,
    vestido: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><path d="M24 8 H40 L46 16 L40 20 L38 30 L52 56 H12 L26 30 L24 20 L18 16 Z"/></svg>`,
    buzo: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><path d="M22 14 C22 8 42 8 42 14 L44 12 L54 22 L46 29 L46 56 L18 56 L18 29 L10 22 L20 12 Z"/><path d="M24 34 H40"/></svg>`,
    camisa: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><path d="M20 10 L30 10 L32 16 L34 10 L44 10 L54 20 L47 27 L47 56 L17 56 L17 27 L10 20 Z"/><line x1="32" y1="16" x2="32" y2="56"/></svg>`,
    falda: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><rect x="20" y="10" width="24" height="8" rx="2"/><path d="M20 18 H44 L54 56 H10 Z"/></svg>`,
    bolsa: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><path d="M22 22 C18 34 18 46 24 54 C28 58 36 58 40 54 C46 46 46 34 42 22 Z"/><path d="M27 22 L23 12 M37 22 L41 12"/><circle cx="32" cy="10" r="3"/></svg>`,
    tacho: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><rect x="26" y="8" width="12" height="6" rx="2"/><rect x="14" y="14" width="36" height="6" rx="2"/><path d="M18 22 H46 L42 56 H22 Z"/><line x1="26" y1="28" x2="27" y2="50"/><line x1="38" y1="28" x2="37" y2="50"/></svg>`,
    residuo: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><path d="M32 10 C40 10 46 14 48 22 C52 28 50 36 44 40 C46 48 40 54 32 52 C24 56 16 50 18 42 C12 38 12 28 18 22 C18 14 26 10 32 10 Z"/><path d="M26 26 L34 34 M36 24 L30 40"/></svg>`,
  };

  const MENSAJES_FINALES = [
    { min: 0,   max: 60,  texto: "Cada prenda cuenta. ¡Intentá nuevamente!" },
    { min: 70,  max: 120, texto: "Buen trabajo. Ya estás ayudando a extender la vida útil de la ropa." },
    { min: 130, max: 170, texto: "Excelente. Cada decisión hace una diferencia." },
    { min: 180, max: 200, texto: "¡Increíble! Sos un verdadero Circular Hero." },
  ];

  /* ---------------- ESTADO ---------------- */
  const state = {
    score: 0,
    garments: 0,
    lives: VIDAS_INICIALES,
    timeLeft: DURACION_JUEGO,
    record: Number(localStorage.getItem("dressRescueRecord") || 0),
    running: false,
    soundOn: true,
    spawnSpeed: 1600, // ms entre spawns, baja con el tiempo
    fallDuration: 4200, // ms que tarda un objeto en caer
  };

  let spawnTimer = null;
  let countdownTimer = null;
  let gameTimer = null;
  let catcherX = null; // posición horizontal del catcher (px, relativo al field)

  /* ---------------- REFERENCIAS DOM ---------------- */
  const screens = {
    start: document.getElementById("screen-start"),
    countdown: document.getElementById("screen-countdown"),
    game: document.getElementById("screen-game"),
    end: document.getElementById("screen-end"),
    voucher: document.getElementById("screen-voucher"),
    detail: document.getElementById("screen-detail"),
  };

  const el = {
    countdownNumber: document.getElementById("countdown-number"),
    hudTime: document.getElementById("hud-time"),
    hudScore: document.getElementById("hud-score"),
    hudRecord: document.getElementById("hud-record"),
    hudLives: document.getElementById("hud-lives"),
    progressFill: document.getElementById("progress-fill"),
    gameField: document.getElementById("game-field"),
    catcher: document.getElementById("catcher"),
    endGarments: document.getElementById("end-garments"),
    endScore: document.getElementById("end-score"),
    endMessage: document.getElementById("end-message"),
    confettiLayer: document.getElementById("confetti-layer"),
    voucherPoints: document.getElementById("voucher-points"),
    voucherCode: document.getElementById("voucher-code"),
    qrCode: document.getElementById("qr-code"),
    detailCode: document.getElementById("detail-code"),
    detailPoints: document.getElementById("detail-points"),
    loader: document.getElementById("loader"),
    successBlock: document.getElementById("success-block"),
    successPoints: document.getElementById("success-points"),
    soundIcon: document.getElementById("sound-icon"),
  };

  let currentVoucherCode = "";

  /* ---------------- NAVEGACIÓN DE PANTALLAS ---------------- */
  function showScreen(name) {
    Object.values(screens).forEach((s) => s.classList.remove("active"));
    screens[name].classList.add("active");
  }

  /* ---------------- SONIDO (Web Audio, sin archivos externos) ---------------- */
  let audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }
  function beep(freq, duration, type = "sine", vol = 0.15) {
    if (!state.soundOn) return;
    ensureAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = vol;
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.stop(audioCtx.currentTime + duration);
  }
  const sound = {
    catchGood: () => beep(880, 0.18, "sine", 0.12),
    catchBad: () => beep(160, 0.25, "sawtooth", 0.1),
    record: () => { beep(660, 0.15); setTimeout(() => beep(990, 0.2), 120); },
    finish: () => { beep(523, 0.15); setTimeout(() => beep(659, 0.15), 140); setTimeout(() => beep(784, 0.25), 280); },
  };

  document.getElementById("sound-toggle").addEventListener("click", () => {
    state.soundOn = !state.soundOn;
    el.soundIcon.textContent = state.soundOn ? "🔊" : "🔇";
  });

  /* ---------------- INICIO / COUNTDOWN ---------------- */
  document.getElementById("btn-start").addEventListener("click", startCountdown);

  function startCountdown() {
    ensureAudio();
    showScreen("countdown");
    let count = 3;
    el.countdownNumber.textContent = count;
    el.countdownNumber.style.animation = "none";
    void el.countdownNumber.offsetWidth;
    el.countdownNumber.style.animation = "";

    countdownTimer = setInterval(() => {
      count -= 1;
      if (count > 0) {
        el.countdownNumber.textContent = count;
        el.countdownNumber.style.animation = "none";
        void el.countdownNumber.offsetWidth;
        el.countdownNumber.style.animation = "";
      } else if (count === 0) {
        el.countdownNumber.textContent = "¡Comenzar!";
      } else {
        clearInterval(countdownTimer);
        startGame();
      }
    }, 800);
  }

  /* ---------------- JUEGO ---------------- */
  function startGame() {
    state.score = 0;
    state.garments = 0;
    state.lives = VIDAS_INICIALES;
    state.timeLeft = DURACION_JUEGO;
    state.spawnSpeed = 1600;
    state.running = true;

    updateHud();
    showScreen("game");

    // posicionar catcher al centro
    const fieldRect = el.gameField.getBoundingClientRect();
    catcherX = fieldRect.width / 2 - el.catcher.offsetWidth / 2;
    positionCatcher();

    gameTimer = setInterval(tickTime, 1000);
    scheduleSpawn();
  }

  function tickTime() {
    state.timeLeft -= 1;
    el.hudTime.textContent = state.timeLeft;
    el.progressFill.style.width = `${(state.timeLeft / DURACION_JUEGO) * 100}%`;

    // acelera un poco la caída de objetos con el tiempo
    if (state.timeLeft % 15 === 0 && state.spawnSpeed > 800) {
      state.spawnSpeed -= 200;
    }

    if (state.timeLeft <= 0) {
      endGame();
    }
  }

  function scheduleSpawn() {
    if (!state.running) return;
    spawnItem();
    spawnTimer = setTimeout(scheduleSpawn, state.spawnSpeed + Math.random() * 500);
  }

  function spawnItem() {
    const isTrash = Math.random() < 0.35;
    const pool = isTrash ? BASURA : PRENDAS;
    const data = pool[Math.floor(Math.random() * pool.length)];

    const fieldWidth = el.gameField.clientWidth;
    const itemEl = document.createElement("div");
    itemEl.className = "falling-item" + (isTrash ? " trash" : "");
    itemEl.innerHTML = `<span class="item-icon">${ICONS[data.icono]}</span><span>${data.nombre}</span>`;

    const startX = Math.random() * (fieldWidth - 90);
    itemEl.style.left = `${startX}px`;
    itemEl.style.transition = `top ${state.fallDuration}ms linear`;

    el.gameField.appendChild(itemEl);

    // forzar reflow y animar caída
    requestAnimationFrame(() => {
      itemEl.style.top = `${el.gameField.clientHeight + 20}px`;
    });

    itemEl.dataset.isTrash = isTrash ? "1" : "0";
    itemEl.dataset.caught = "0";

    // chequeo de colisión mientras cae
    const collisionCheck = setInterval(() => {
      if (!state.running || itemEl.dataset.caught === "1") {
        clearInterval(collisionCheck);
        return;
      }
      if (checkCollision(itemEl)) {
        itemEl.dataset.caught = "1";
        clearInterval(collisionCheck);
        catchItem(itemEl, isTrash);
      }
    }, 40);

    // remover si llega abajo sin ser atrapado
    setTimeout(() => {
      if (itemEl.dataset.caught === "0") {
        itemEl.remove();
      }
      clearInterval(collisionCheck);
    }, state.fallDuration + 60);
  }

  function checkCollision(itemEl) {
    const itemRect = itemEl.getBoundingClientRect();
    const catcherRect = el.catcher.getBoundingClientRect();
    const itemBottom = itemRect.top + itemRect.height;
    const overlapX = itemRect.left < catcherRect.right && itemRect.right > catcherRect.left;
    const overlapY = itemBottom >= catcherRect.top && itemRect.top <= catcherRect.bottom;
    return overlapX && overlapY;
  }

  function catchItem(itemEl, isTrash) {
    const rect = itemEl.getBoundingClientRect();
    const fieldRect = el.gameField.getBoundingClientRect();
    const relX = rect.left - fieldRect.left + rect.width / 2;
    const relY = rect.top - fieldRect.top + rect.height / 2;

    if (isTrash) {
      state.score = Math.max(0, state.score - PUNTOS_ERROR);
      state.lives = Math.max(0, state.lives - 1);
      itemEl.classList.add("caught-bad");
      el.catcher.classList.remove("hit");
      void el.catcher.offsetWidth;
      el.catcher.classList.add("hit");
      spawnParticles(relX, relY, "#b23b3b", 6);
      sound.catchBad();
    } else {
      const before = state.score;
      state.score = Math.min(PUNTAJE_MAXIMO, state.score + PUNTOS_ACIERTO);
      state.garments += 1;
      itemEl.classList.add("caught-good");
      spawnParticles(relX, relY, "#111111", 8);
      sound.catchGood();
      if (state.score > state.record && before <= state.record) {
        state.record = state.score;
        localStorage.setItem("dressRescueRecord", String(state.record));
        sound.record();
      }
    }

    updateHud();
    setTimeout(() => itemEl.remove(), 450);

    if (state.lives <= 0) {
      endGame();
    }
  }

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = "particle";
      const angle = (Math.PI * 2 * i) / count;
      const dist = 30 + Math.random() * 20;
      p.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      p.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.background = color;
      el.gameField.appendChild(p);
      setTimeout(() => p.remove(), 650);
    }
  }

  function updateHud() {
    el.hudScore.textContent = state.score;
    el.hudRecord.textContent = state.record;
    el.hudLives.textContent = "❤️".repeat(state.lives) + "🖤".repeat(VIDAS_INICIALES - state.lives);
  }

  /* ---------------- CONTROL DEL CATCHER ---------------- */
  function positionCatcher() {
    const fieldWidth = el.gameField.clientWidth;
    const maxX = fieldWidth - el.catcher.offsetWidth;
    catcherX = Math.max(0, Math.min(catcherX, maxX));
    el.catcher.style.left = `${catcherX}px`;
  }

  el.gameField.addEventListener("mousemove", (e) => {
    if (!state.running) return;
    const rect = el.gameField.getBoundingClientRect();
    catcherX = e.clientX - rect.left - el.catcher.offsetWidth / 2;
    positionCatcher();
  });

  el.gameField.addEventListener("touchmove", (e) => {
    if (!state.running) return;
    const touch = e.touches[0];
    const rect = el.gameField.getBoundingClientRect();
    catcherX = touch.clientX - rect.left - el.catcher.offsetWidth / 2;
    positionCatcher();
    e.preventDefault();
  }, { passive: false });

  document.addEventListener("keydown", (e) => {
    if (!state.running) return;
    const step = 28;
    if (e.key === "ArrowLeft") { catcherX -= step; positionCatcher(); }
    if (e.key === "ArrowRight") { catcherX += step; positionCatcher(); }
  });

  window.addEventListener("resize", () => {
    if (screens.game.classList.contains("active")) positionCatcher();
  });

  /* ---------------- FIN DEL JUEGO ---------------- */
  function endGame() {
    if (!state.running) return;
    state.running = false;
    clearInterval(gameTimer);
    clearTimeout(spawnTimer);

    // limpiar objetos restantes
    document.querySelectorAll(".falling-item").forEach((n) => n.remove());

    el.endGarments.textContent = state.garments;
    el.endScore.textContent = state.score;

    const msg = MENSAJES_FINALES.find((m) => state.score >= m.min && state.score <= m.max);
    el.endMessage.textContent = msg ? msg.texto : "";

    sound.finish();
    showScreen("end");
    launchConfetti();
  }

  function launchConfetti() {
    el.confettiLayer.innerHTML = "";
    const colors = ["#111111", "#ffffff", "#9a9a98"];
    for (let i = 0; i < 40; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.border = "1px solid #dcdcda";
      piece.style.animationDuration = `${2 + Math.random() * 2}s`;
      piece.style.animationDelay = `${Math.random() * 0.6}s`;
      el.confettiLayer.appendChild(piece);
    }
    setTimeout(() => { el.confettiLayer.innerHTML = ""; }, 4200);
  }

  /* ---------------- VOUCHER ---------------- */
  function generateVoucherCode() {
    const rand = () => Math.floor(1000 + Math.random() * 9000);
    return `ZC-${rand()}-${rand()}`;
  }

  document.getElementById("btn-voucher").addEventListener("click", () => {
    currentVoucherCode = generateVoucherCode();
    el.voucherPoints.textContent = state.score;
    el.voucherCode.textContent = currentVoucherCode;
    renderQr(currentVoucherCode);
    showScreen("voucher");
  });

  function renderQr(code) {
    el.qrCode.innerHTML = "";
    if (window.QRCode) {
      new QRCode(el.qrCode, {
        text: `DRESS-RESCUE|${code}|${state.score}`,
        width: 130,
        height: 130,
        colorDark: "#111111",
        colorLight: "#ffffff",
      });
    } else {
      el.qrCode.textContent = code; // fallback si no cargó la librería
    }
  }

  el.qrCode.addEventListener("click", () => {
    el.detailCode.textContent = currentVoucherCode;
    el.detailPoints.textContent = state.score;
    el.loader.hidden = true;
    el.successBlock.hidden = true;
    showScreen("detail");
  });

  document.getElementById("btn-download-voucher").addEventListener("click", () => {
    downloadVoucherPng();
  });

  function downloadVoucherPng() {
    // Genera una versión simple del voucher como imagen PNG vía canvas
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 800;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);

    ctx.fillStyle = "#111111";
    ctx.textAlign = "center";
    ctx.font = "600 34px Georgia, serif";
    ctx.fillText("ZARA CIRCULAR", canvas.width / 2, 140);

    ctx.font = "500 14px sans-serif";
    ctx.fillStyle = "#9a9a98";
    ctx.fillText("RECOMPENSA", canvas.width / 2, 175);

    ctx.fillStyle = "#111111";
    ctx.font = "600 64px Georgia, serif";
    ctx.fillText(String(state.score), canvas.width / 2, 300);
    ctx.font = "400 14px sans-serif";
    ctx.fillStyle = "#9a9a98";
    ctx.fillText("PUNTOS OBTENIDOS", canvas.width / 2, 330);

    ctx.fillStyle = "#111111";
    ctx.font = "600 26px sans-serif";
    ctx.fillText(currentVoucherCode, canvas.width / 2, 420);

    ctx.font = "400 14px sans-serif";
    ctx.fillStyle = "#9a9a98";
    ctx.fillText("Válido por 30 días", canvas.width / 2, 460);

    const link = document.createElement("a");
    link.download = `voucher-${currentVoucherCode}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  document.getElementById("btn-share").addEventListener("click", async () => {
    const text = `Rescaté ${state.garments} prendas y obtuve ${state.score}/200 puntos en Dress Rescue 🌿 #ZaraCircular`;
    if (navigator.share) {
      try { await navigator.share({ text }); } catch (e) { /* usuario canceló */ }
    } else {
      navigator.clipboard?.writeText(text);
      alert("Resultado copiado al portapapeles ✔");
    }
  });

  /* ---------------- AGREGAR PUNTOS (simulación) ---------------- */
  document.getElementById("btn-add-points").addEventListener("click", () => {
    el.loader.hidden = false;
    document.getElementById("btn-add-points").disabled = true;
    setTimeout(() => {
      el.successPoints.textContent = state.score;
      el.successBlock.hidden = false;
    }, 2000);
  });

  document.getElementById("btn-back-voucher").addEventListener("click", () => {
    document.getElementById("btn-add-points").disabled = false;
    showScreen("voucher");
  });

  /* ---------------- REJUGAR ---------------- */
  function resetAndReplay() {
    document.getElementById("btn-add-points").disabled = false;
    showScreen("start");
  }
  document.getElementById("btn-replay").addEventListener("click", resetAndReplay);
  document.getElementById("btn-replay-2").addEventListener("click", resetAndReplay);

  /* ---------------- INIT ---------------- */
  updateHud();
})();
