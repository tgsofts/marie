const SimGas = (() => {
  const state = {
    temp: 300,   // K
    vol: 20,     // L
    moles: 1.2,  // mol
    particles: [],
    running: true
  };

  function initParticles() {
    const count = Math.round(state.moles * 24);
    state.particles = [];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      state.particles.push({
        rx: 0.1 + Math.random() * 0.8,
        ry: 0.1 + Math.random() * 0.8,
        vx: Math.cos(ang),
        vy: Math.sin(ang)
      });
    }
  }
  initParticles();

  function getControls(t) {
    return [
      { key: "temp", label: t.gasTemp, min: 100, max: 800, step: 10, unit: "K", val: state.temp },
      { key: "vol", label: t.gasVol, min: 5, max: 40, step: 0.5, unit: "L", val: state.vol },
      { key: "moles", label: t.gasMoles, min: 0.3, max: 3.0, step: 0.1, unit: "mol", val: state.moles }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
    if (key === "moles") initParticles();
  }

  function reset(playSound = true) {
    state.temp = 300;
    state.vol = 20;
    state.moles = 1.2;
    state.running = true;
    initParticles();
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function getMetrics(t) {
    const R = 0.0821;
    const pressure = (state.moles * R * state.temp) / state.vol;
    const avgSpeed = Math.round(28 * Math.sqrt(state.temp));
    const hits = Math.round(pressure * 42);
    return [
      { label: t.gasPressure, value: `${pressure.toFixed(2)} atm` },
      { label: t.gasAvgSpeed, value: `${avgSpeed} m/s` },
      { label: t.gasCollisions, value: `${hits} /s` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    const speedFactor = Math.sqrt(state.temp / 300) * 0.65;
    state.particles.forEach((p) => {
      p.rx += p.vx * speedFactor * dt;
      p.ry += p.vy * speedFactor * dt;
      if (p.rx <= 0.03) { p.rx = 0.03; p.vx = Math.abs(p.vx); }
      if (p.rx >= 0.97) { p.rx = 0.97; p.vx = -Math.abs(p.vx); }
      if (p.ry <= 0.04) { p.ry = 0.04; p.vy = Math.abs(p.vy); }
      if (p.ry >= 0.96) { p.ry = 0.96; p.vy = -Math.abs(p.vy); }
    });
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const boxLeft = 140;
    const boxTop = 65;
    const boxH = 290;
    const maxW = 500;
    const boxW = 120 + ((state.vol - 5) / 35) * (maxW - 120);

    // רקע המיכל (משתנה קלות לפי טמפרטורה)
    const heatRatio = (state.temp - 100) / 700;
    ctx.fillStyle = `rgba(${Math.round(50 + heatRatio * 190)}, ${Math.round(140 - heatRatio * 60)}, ${Math.round(240 - heatRatio * 180)}, 0.1)`;
    ctx.fillRect(boxLeft, boxTop, boxW, boxH);

    // דפנות המיכל
    ctx.strokeStyle = "#323338";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(boxLeft + boxW, boxTop);
    ctx.lineTo(boxLeft, boxTop);
    ctx.lineTo(boxLeft, boxTop + boxH);
    ctx.lineTo(boxLeft + boxW, boxTop + boxH);
    ctx.stroke();

    // בוכנה זזה בצד ימין
    ctx.fillStyle = "#676879";
    ctx.fillRect(boxLeft + boxW - 10, boxTop + 2, 18, boxH - 4);
    ctx.fillStyle = "#9aa0b4";
    ctx.fillRect(boxLeft + boxW + 8, boxTop + boxH / 2 - 12, 95, 24);

    // מולקולות הגז
    const pColor = state.temp > 500 ? "#e2445c" : (state.temp < 220 ? "#0073ea" : "#00ca72");
    ctx.fillStyle = pColor;
    state.particles.forEach((p) => {
      const px = boxLeft + 10 + p.rx * (boxW - 28);
      const py = boxTop + 10 + p.ry * (boxH - 20);
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // מד לחץ ויזואלי למעלה
    const R = 0.0821;
    const pressure = (state.moles * R * state.temp) / state.vol;
    ctx.fillStyle = "#323338";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(`V = ${state.vol} L  |  T = ${state.temp} K  |  P = ${pressure.toFixed(2)} atm`, boxLeft, boxTop - 16);
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
