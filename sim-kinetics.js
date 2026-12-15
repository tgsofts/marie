const SimKinetics = (() => {
  const state = { catalyst: 0, temp: 320, conc: 1.5, particles: [], products: 0, running: true };

  function initParticles() {
    const count = Math.round(state.conc * 22);
    state.particles = [];
    state.products = 0;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      state.particles.push({
        x: 55 + Math.random() * 340,
        y: 65 + Math.random() * 300,
        vx: Math.cos(ang),
        vy: Math.sin(ang),
        isProd: false
      });
    }
  }
  initParticles();

  function getControls(t) {
    return [
      {
        key: "catalyst", label: t.catalystMode, type: "toggle", val: state.catalyst,
        options: [
          { value: 0, label: t.noCatalyst },
          { value: 1, label: t.withCatalyst }
        ]
      },
      { key: "temp", label: t.kinTemp, min: 250, max: 600, step: 10, unit: "K", val: state.temp },
      { key: "conc", label: t.kinConc, min: 0.5, max: 3.0, step: 0.5, unit: "M", val: state.conc }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
    if (key === "conc") initParticles();
  }

  function reset(playSound = true) {
    state.catalyst = 0; state.temp = 320; state.conc = 1.5; state.running = true;
    initParticles();
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function calcRate() {
    const ea = state.catalyst === 1 ? 35 : 65; // kJ/mol
    const k = Math.exp((state.temp - 250) / 110) * (state.catalyst === 1 ? 2.4 : 1);
    return { ea, rate: +(k * state.conc).toFixed(2) };
  }

  function getMetrics(t) {
    const { ea, rate } = calcRate();
    return [
      { label: t.actEnergy, value: `${ea} kJ/mol` },
      { label: t.reactionRate, value: `${rate} M/s` },
      { label: t.productsFormed, value: `${state.products} / ${state.particles.length}` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    const speed = (state.temp / 250) * 110;
    const prob = (state.catalyst === 1 ? 0.045 : 0.012) * (state.temp / 300);

    state.particles.forEach((p, idx) => {
      p.x += p.vx * speed * dt;
      p.y += p.vy * speed * dt;
      if (p.x < 48) { p.x = 48; p.vx = Math.abs(p.vx); }
      if (p.x > 402) { p.x = 402; p.vx = -Math.abs(p.vx); }
      if (p.y < 58) { p.y = 58; p.vy = Math.abs(p.vy); }
      if (p.y > 372) { p.y = 372; p.vy = -Math.abs(p.vy); }

      if (!p.isProd && idx % 2 === 0 && Math.random() < prob * dt * 8) {
        p.isProd = true;
        state.products++;
      }
    });
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);

    // מיכל תגובה בצד שמאל
    ctx.fillStyle = "#f7f9fc";
    ctx.fillRect(40, 50, 370, 330);
    ctx.strokeStyle = "#323338";
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 50, 370, 330);

    state.particles.forEach((p, i) => {
      ctx.fillStyle = p.isProd ? "#00ca72" : (i % 2 === 0 ? "#0073ea" : "#ff642e");
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.isProd ? 8 : 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // פרופיל אנרגיה בצד ימין
    const gx = 450, gw = 310, gy = 340;
    ctx.strokeStyle = "#676879"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(gx, 65); ctx.lineTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();

    const peakY = state.catalyst === 1 ? 185 : 105;
    ctx.strokeStyle = state.catalyst === 1 ? "#a25ddc" : "#e2445c";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(gx + 15, 240);
    ctx.lineTo(gx + 75, 240);
    ctx.quadraticCurveTo(gx + 155, peakY, gx + 225, 295);
    ctx.lineTo(gx + 290, 295);
    ctx.stroke();

    // חץ אנרגיית שפעול Ea
    const topPeak = (240 + peakY) / 2;
    ctx.strokeStyle = "#323338"; ctx.setLineDash([4, 4]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(gx + 150, 240); ctx.lineTo(gx + 150, topPeak + 15); ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#323338"; ctx.font = "bold 13px sans-serif";
    ctx.fillText(`Ea = ${state.catalyst === 1 ? 35 : 65} kJ/mol`, gx + 160, (240 + topPeak) / 2);
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
