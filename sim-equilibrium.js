const SimEquilibrium = (() => {
  const state = { temp: 300, pressure: 1.5, extraA: 0, particles: [], shiftDir: 0, running: true };

  function initParticles() {
    state.particles = [];
    for (let i = 0; i < 36; i++) {
      const ang = Math.random() * Math.PI * 2;
      state.particles.push({
        x: 60 + Math.random() * 440,
        y: 65 + Math.random() * 300,
        vx: Math.cos(ang),
        vy: Math.sin(ang),
        type: i < 12 ? "A" : (i < 24 ? "B" : "C")
      });
    }
  }
  initParticles();

  function getControls(t) {
    return [
      { key: "temp", label: t.eqTemp, min: 200, max: 600, step: 20, unit: "K", val: state.temp },
      { key: "pressure", label: t.eqPressure, min: 0.5, max: 5.0, step: 0.5, unit: "atm", val: state.pressure },
      { key: "extraA", label: t.addReactant, min: 0, max: 5, step: 1, unit: "mol", val: state.extraA }
    ];
  }

  function setParam(key, val) {
    const prev = state[key];
    state[key] = parseFloat(val);
    if (key === "temp") state.shiftDir = state.temp > prev ? -1 : 1; // אקסותרמי: חימום מזיז שמאלה
    if (key === "pressure") state.shiftDir = state.pressure > prev ? 1 : -1; // פחות מולי גז בצד ימין
    if (key === "extraA") state.shiftDir = state.extraA > prev ? 1 : -1;
  }

  function reset(playSound = true) {
    state.temp = 300; state.pressure = 1.5; state.extraA = 0; state.shiftDir = 0; state.running = true;
    initParticles();
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function calcEquilibrium() {
    // A(g) + 2B(g) <=> C(g) + Heat (ΔH < 0)
    const kc = +(Math.exp((450 - state.temp) / 140) * 1.8).toFixed(2);
    const rawScore = (kc * state.pressure * (1 + state.extraA * 0.35));
    const yieldPct = Math.min(92, Math.max(12, Math.round((rawScore / (rawScore + 3.5)) * 100)));
    return { kc, yieldPct };
  }

  function getMetrics(t) {
    const { kc, yieldPct } = calcEquilibrium();
    const shiftText = state.shiftDir === 1 ? t.shiftRight : (state.shiftDir === -1 ? t.shiftLeft : t.shiftBalanced);
    return [
      { label: t.kcValue, value: `${kc}` },
      { label: t.yieldPct, value: `${yieldPct}%` },
      { label: t.eqShift, value: shiftText }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    const { yieldPct } = calcEquilibrium();
    const targetC = Math.round((yieldPct / 100) * state.particles.length);
    const speed = (state.temp / 300) * 95;

    state.particles.forEach((p, idx) => {
      p.x += p.vx * speed * dt;
      p.y += p.vy * speed * dt;
      if (p.x < 52) { p.x = 52; p.vx = Math.abs(p.vx); }
      if (p.x > 508) { p.x = 508; p.vx = -Math.abs(p.vx); }
      if (p.y < 58) { p.y = 58; p.vy = Math.abs(p.vy); }
      if (p.y > 372) { p.y = 372; p.vy = -Math.abs(p.vy); }

      if (idx < targetC) p.type = "C";
      else p.type = idx % 2 === 0 ? "A" : "B";
    });
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);

    // מיכל תגובה הפיכה
    ctx.fillStyle = "#f7f9fc";
    ctx.fillRect(42, 50, 476, 330);
    ctx.strokeStyle = "#323338";
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 50, 476, 330);

    state.particles.forEach((p) => {
      ctx.fillStyle = p.type === "C" ? "#00ca72" : (p.type === "A" ? "#0073ea" : "#ff642e");
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.type === "C" ? 8.5 : 5.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // מד עמודות תוצרים מול מגיבים בצד ימין
    const { yieldPct } = calcEquilibrium();
    const barX = 590, barBottom = 350, barH = 260;

    ctx.fillStyle = "#eef2f8";
    ctx.fillRect(barX, barBottom - barH, 45, barH);
    ctx.fillRect(barX + 75, barBottom - barH, 45, barH);

    const reactH = ((100 - yieldPct) / 100) * barH;
    const prodH = (yieldPct / 100) * barH;

    ctx.fillStyle = "#0073ea";
    ctx.fillRect(barX, barBottom - reactH, 45, reactH);
    ctx.fillStyle = "#00ca72";
    ctx.fillRect(barX + 75, barBottom - prodH, 45, prodH);

    ctx.fillStyle = "#323338";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("A + 2B", barX + 22, barBottom + 20);
    ctx.fillText("C", barX + 97, barBottom + 20);
    ctx.fillText(`${yieldPct}%`, barX + 97, barBottom - prodH - 8);
    ctx.textAlign = "start";
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
