const SimVsepr = (() => {
  const state = { bonded: 4, lone: 0, angle: 0.4, running: true };

  function getControls(t) {
    return [
      { key: "bonded", label: t.bondedAtoms, min: 2, max: 4, step: 1, unit: "", val: state.bonded },
      { key: "lone", label: t.lonePairs, min: 0, max: 2, step: 1, unit: "", val: state.lone }
    ];
  }

  function setParam(key, val) {
    state[key] = parseInt(val, 10);
    if (state.bonded + state.lone > 4) {
      if (key === "bonded") state.lone = 4 - state.bonded;
      else state.bonded = 4 - state.lone;
    }
  }

  function reset(playSound = true) {
    state.bonded = 4; state.lone = 0; state.running = true;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function getShapeInfo(t) {
    const b = state.bonded, l = state.lone;
    if (b === 2 && l === 0) return { name: t.shapeLinear, deg: "180°", polar: false, dirs: [[-1, 0], [1, 0]], lones: [] };
    if (b === 3 && l === 0) return { name: t.shapeTrigPlanar, deg: "120°", polar: false, dirs: [[0, -1], [-0.87, 0.5], [0.87, 0.5]], lones: [] };
    if (b === 2 && l === 1) return { name: t.shapeBent, deg: "117°", polar: true, dirs: [[-0.87, 0.5], [0.87, 0.5]], lones: [[0, -1]] };
    if (b === 4 && l === 0) return { name: t.shapeTetra, deg: "109.5°", polar: false, dirs: [[0, -1], [-0.9, 0.42], [0.9, 0.42], [0.15, 0.78]], lones: [] };
    if (b === 3 && l === 1) return { name: t.shapePyramid, deg: "107°", polar: true, dirs: [[-0.88, 0.45], [0.88, 0.45], [0.1, 0.78]], lones: [[0, -1]] };
    return { name: t.shapeBent, deg: "104.5°", polar: true, dirs: [[-0.82, 0.55], [0.82, 0.55]], lones: [[-0.4, -0.88], [0.4, -0.88]] };
  }

  function getMetrics(t) {
    const info = getShapeInfo(t);
    return [
      { label: t.geomShape, value: info.name },
      { label: t.bondAngle, value: info.deg },
      { label: t.polarity, value: info.polar ? t.polarYes : t.polarNo }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    state.angle += dt * 0.8;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2 + 10;
    const info = getShapeInfo(I18N.he);
    const len = 115;
    const sway = Math.sin(state.angle) * 0.08;

    // זוגות אלקטרונים בלתי קושרים (ענני מטען סגולים)
    info.lones.forEach(([dx, dy]) => {
      const ang = Math.atan2(dy, dx) + sway;
      const lx = cx + Math.cos(ang) * 68;
      const ly = cy + Math.sin(ang) * 68;
      ctx.fillStyle = "rgba(162, 93, 220, 0.22)";
      ctx.beginPath();
      ctx.ellipse(lx, ly, 34, 22, ang, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#a25ddc";
      ctx.beginPath();
      ctx.arc(lx - 5 * Math.sin(ang), ly + 5 * Math.cos(ang), 4, 0, Math.PI * 2);
      ctx.arc(lx + 5 * Math.sin(ang), ly - 5 * Math.cos(ang), 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // קשרים קוולנטיים ואטומים קשורים
    info.dirs.forEach(([dx, dy], idx) => {
      const ang = Math.atan2(dy, dx) + sway;
      const ax = cx + Math.cos(ang) * len;
      const ay = cy + Math.sin(ang) * len;

      ctx.strokeStyle = "#676879";
      ctx.lineWidth = idx === 3 ? 8 : 5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ax, ay);
      ctx.stroke();

      ctx.fillStyle = "#0073ea";
      ctx.beginPath();
      ctx.arc(ax, ay, idx === 3 ? 23 : 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // אטום מרכזי
    ctx.fillStyle = "#ff642e";
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // תווית זווית הקשר
    ctx.fillStyle = "#323338";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`∠ ${info.deg}`, cx, h - 32);
    ctx.textAlign = "start";
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
