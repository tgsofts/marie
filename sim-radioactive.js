const SimRadioactive = (() => {
  const state = { isotope: "C14", speed: 1.5, elapsedHalfLives: 0, nuclei: [], history: [], running: true };

  const ISOTOPES = {
    C14:  { label: "C-14 → N-14", halfLifeText: "5,730 y", color: "#0073ea" },
    I131: { label: "I-131 → Xe-131", halfLifeText: "8.0 d", color: "#a25ddc" },
    U238: { label: "U-238 → Th-234", halfLifeText: "4.5 By", color: "#00ca72" }
  };

  function initNuclei() {
    state.elapsedHalfLives = 0;
    state.nuclei = [];
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        state.nuclei.push({ r, c, decayThreshold: Math.random() * 5.2, decayed: false });
      }
    }
    state.history = [{ t: 0, rem: 100 }];
  }
  initNuclei();

  function getControls(t) {
    return [
      {
        key: "isotope", label: t.isotopeSelect, type: "toggle", val: state.isotope,
        options: [
          { value: "C14", label: t.isoC14 },
          { value: "I131", label: t.isoI131 },
          { value: "U238", label: t.isoU238 }
        ]
      },
      { key: "speed", label: t.decaySpeed, min: 0.5, max: 4.0, step: 0.5, unit: "×", val: state.speed }
    ];
  }

  function setParam(key, val) {
    state[key] = key === "isotope" ? val : parseFloat(val);
    if (key === "isotope") initNuclei();
  }

  function reset(playSound = true) {
    state.speed = 1.5; state.running = true;
    initNuclei();
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    if (state.elapsedHalfLives >= 5) initNuclei();
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function getMetrics(t) {
    const rem = state.nuclei.filter(n => !n.decayed).length;
    return [
      { label: t.remainingPct, value: `${rem}%` },
      { label: t.halfLivesPassed, value: `${state.elapsedHalfLives.toFixed(2)} t½` },
      { label: t.decayedCount, value: `${100 - rem} / 100` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    state.elapsedHalfLives = Math.min(5, state.elapsedHalfLives + dt * 0.35 * state.speed);

    let newlyDecayed = 0;
    state.nuclei.forEach(n => {
      const targetDecayed = (1 - Math.pow(0.5, state.elapsedHalfLives));
      if (!n.decayed && n.decayThreshold / 5.2 < targetDecayed) {
        n.decayed = true;
        newlyDecayed++;
      }
    });

    if (newlyDecayed > 0 && Math.random() < 0.35) SoundFX.tick();

    const rem = state.nuclei.filter(n => !n.decayed).length;
    const last = state.history[state.history.length - 1];
    if (!last || state.elapsedHalfLives - last.t >= 0.06) {
      state.history.push({ t: state.elapsedHalfLives, rem });
    }

    if (state.elapsedHalfLives >= 5) {
      state.running = false;
      SoundFX.chime();
      return true;
    }
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const info = ISOTOPES[state.isotope];

    // רשת 100 גרעינים בצד שמאל
    const startX = 65, startY = 85, gap = 28;
    state.nuclei.forEach(n => {
      const cx = startX + n.c * gap;
      const cy = startY + n.r * gap;
      ctx.fillStyle = n.decayed ? "#cbd5e1" : info.color;
      ctx.beginPath();
      ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = "#323338"; ctx.font = "bold 14px sans-serif";
    ctx.fillText(`${info.label}  (t½ = ${info.halfLifeText})`, startX - 8, 56);

    // גרף התפרקות מעריכי בצד ימין
    const gLeft = 395, gRight = w - 50, gTop = 75, gBot = 365;
    const gW = gRight - gLeft, gH = gBot - gTop;

    ctx.strokeStyle = "#676879"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(gLeft, gTop); ctx.lineTo(gLeft, gBot); ctx.lineTo(gRight, gBot); ctx.stroke();

    // עקומה תיאורטית ברקע
    ctx.strokeStyle = "#e2e8f0"; ctx.setLineDash([4, 4]); ctx.lineWidth = 2;
    ctx.beginPath();
    for (let t = 0; t <= 5; t += 0.1) {
      const px = gLeft + (t / 5) * gW;
      const py = gBot - Math.pow(0.5, t) * gH;
      if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke(); ctx.setLineDash([]);

    // עקומת ניסוי בפועל
    ctx.strokeStyle = info.color; ctx.lineWidth = 3.5;
    ctx.beginPath();
    state.history.forEach((pt, i) => {
      const px = gLeft + (pt.t / 5) * gW;
      const py = gBot - (pt.rem / 100) * gH;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();

    ctx.fillStyle = "#676879"; ctx.font = "12px sans-serif";
    ctx.fillText("100%", gLeft - 36, gTop + 8);
    ctx.fillText("50%", gLeft - 30, gTop + gH / 2 + 4);
    ctx.fillText("t (Half-Lives: 0 → 5 t½)", gRight - 140, gBot + 22);
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
