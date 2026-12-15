const SimBalance = (() => {
  const state = { rxn: "water", a: 1, b: 1, c: 1, d: 1, running: false };

  const REACTIONS = {
    water: {
      hasD: false,
      eq: (a, b, c) => `${a} H₂ + ${b} O₂ → ${c} H₂O`,
      atoms: (a, b, c) => [
        { sym: "H", left: a * 2, right: c * 2, color: "#0073ea" },
        { sym: "O", left: b * 2, right: c * 1, color: "#e2445c" }
      ]
    },
    ammonia: {
      hasD: false,
      eq: (a, b, c) => `${a} N₂ + ${b} H₂ → ${c} NH₃`,
      atoms: (a, b, c) => [
        { sym: "N", left: a * 2, right: c * 1, color: "#a25ddc" },
        { sym: "H", left: b * 2, right: c * 3, color: "#0073ea" }
      ]
    },
    methane: {
      hasD: true,
      eq: (a, b, c, d) => `${a} CH₄ + ${b} O₂ → ${c} CO₂ + ${d} H₂O`,
      atoms: (a, b, c, d) => [
        { sym: "C", left: a, right: c, color: "#323338" },
        { sym: "H", left: a * 4, right: d * 2, color: "#0073ea" },
        { sym: "O", left: b * 2, right: c * 2 + d, color: "#e2445c" }
      ]
    }
  };

  function getControls(t) {
    const list = [
      {
        key: "rxn", label: t.reactionType, type: "toggle", val: state.rxn,
        options: [
          { value: "water", label: t.rxnWater },
          { value: "ammonia", label: t.rxnAmmonia },
          { value: "methane", label: t.rxnMethane }
        ]
      },
      { key: "a", label: t.coeffA, min: 1, max: 5, step: 1, unit: "", val: state.a },
      { key: "b", label: t.coeffB, min: 1, max: 5, step: 1, unit: "", val: state.b },
      { key: "c", label: t.coeffC, min: 1, max: 5, step: 1, unit: "", val: state.c }
    ];
    if (REACTIONS[state.rxn].hasD) {
      list.push({ key: "d", label: t.coeffD, min: 1, max: 5, step: 1, unit: "", val: state.d });
    }
    return list;
  }

  function setParam(key, val) {
    if (key === "rxn") {
      state.rxn = val;
      state.a = state.b = state.c = state.d = 1;
    } else {
      state[key] = parseInt(val, 10);
      if (isBalanced()) SoundFX.chime();
    }
  }

  function reset(playSound = true) {
    state.a = state.b = state.c = state.d = 1;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() { SoundFX.pop(520); return false; }

  function isBalanced() {
    return REACTIONS[state.rxn].atoms(state.a, state.b, state.c, state.d).every(i => i.left === i.right);
  }

  function getMetrics(t) {
    const list = REACTIONS[state.rxn].atoms(state.a, state.b, state.c, state.d);
    const diff = list.reduce((s, i) => s + Math.abs(i.left - i.right), 0);
    return [
      { label: t.balanceStatus, value: diff === 0 ? t.balancedYes : t.balancedNo },
      { label: t.atomDiff, value: `${diff}` },
      { label: "Σ", value: `${list.reduce((s, i) => s + i.left, 0)} : ${list.reduce((s, i) => s + i.right, 0)}` }
    ];
  }

  function update() { return false; }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const r = REACTIONS[state.rxn];
    ctx.fillStyle = isBalanced() ? "#00854d" : "#323338";
    ctx.font = "bold 26px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(r.eq(state.a, state.b, state.c, state.d), w / 2, 60);

    const atoms = r.atoms(state.a, state.b, state.c, state.d);
    const colW = w / atoms.length;

    atoms.forEach((atom, idx) => {
      const cx = colW * idx + colW / 2;
      const baseY = 340;
      const tilt = Math.max(-0.32, Math.min(0.32, (atom.right - atom.left) * 0.08));

      ctx.strokeStyle = "#676879"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx, 195); ctx.stroke();
      ctx.fillStyle = "#323338"; ctx.fillRect(cx - 35, baseY, 70, 10);

      ctx.save();
      ctx.translate(cx, 195);
      ctx.rotate(tilt);
      ctx.strokeStyle = atom.left === atom.right ? "#00ca72" : "#ff642e";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(80, 0); ctx.stroke();

      drawStack(ctx, -60, -14, atom.left, atom.color, atom.sym);
      drawStack(ctx, 60, -14, atom.right, atom.color, atom.sym);
      ctx.restore();

      ctx.fillStyle = "#323338"; ctx.font = "bold 15px sans-serif";
      ctx.fillText(`${atom.sym}: ${atom.left} | ${atom.right}`, cx, baseY + 35);
    });
    ctx.textAlign = "start";
  }

  function drawStack(ctx, x, startY, count, color, sym) {
    for (let i = 0; i < Math.min(count, 10); i++) {
      const ax = x + (i % 2 === 0 ? -11 : 11);
      const ay = startY - Math.floor(i / 2) * 22;
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(ax, ay, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "bold 10px sans-serif";
      ctx.fillText(sym, ax, ay + 3.5);
    }
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
