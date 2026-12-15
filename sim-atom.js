const SimAtom = (() => {
  const state = { p: 6, n: 6, e: 6, angle: 0, running: true };

  const ELEMENTS = new Array(
    "", "H (מימן)", "He (הליום)", "Li (ליתיום)", "Be (בריליום)", "B (בור)",
    "C (פחמן)", "N (חנקן)", "O (חמצן)", "F (פלואור)", "Ne (ניאון)",
    "Na (נתרן)", "Mg (מגנזיום)", "Al (אלומיניום)", "Si (צורן)", "P (זרחן)",
    "S (גופרית)", "Cl (כלור)", "Ar (ארגון)"
  );

  function getControls(t) {
    return new Array(
      { key: "p", label: t.protons, min: 1, max: 18, step: 1, unit: "", val: state.p },
      { key: "n", label: t.neutrons, min: 0, max: 22, step: 1, unit: "", val: state.n },
      { key: "e", label: t.electrons, min: 0, max: 18, step: 1, unit: "", val: state.e }
    );
  }

  function setParam(key, val) { state[key] = parseInt(val, 10); }

  function reset(playSound = true) {
    state.p = 6; state.n = 6; state.e = 6; state.running = true;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function getMetrics(t) {
    const charge = state.p - state.e;
    const chargeStr = charge === 0 ? "0" : (charge > 0 ? `+${charge}` : `${charge}`);
    return new Array(
      { label: t.elementName, value: ELEMENTS[state.p] || `Z=${state.p}` },
      { label: t.massNumber, value: `${state.p + state.n}` },
      { label: t.netCharge, value: chargeStr }
    );
  }

  function update(dt) {
    if (!state.running) return false;
    state.angle += dt * 1.4;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.42, cy = h * 0.5;
    const shells = new Array(65, 115, 165);
    const caps = new Array(2, 8, 8);

    shells.forEach((r) => {
      ctx.strokeStyle = "#cfd4e2"; ctx.setLineDash(new Array(4, 4)); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.setLineDash(new Array());

    for (let i = 0; i < state.p + state.n; i++) {
      const r = i === 0 ? 0 : 7 + (i % 4) * 5.5;
      const a = i * 2.4;
      ctx.fillStyle = i < state.p ? "#e2445c" : "#8c93a8";
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.stroke();
    }

    let rem = state.e;
    caps.forEach((cap, sIdx) => {
      const inShell = Math.min(rem, cap);
      rem -= inShell;
      const radius = shells[sIdx];
      const dir = sIdx % 2 === 0 ? 1 : -1;
      for (let i = 0; i < inShell; i++) {
        const ang = state.angle * dir + (i * Math.PI * 2) / inShell;
        ctx.fillStyle = "#0073ea";
        ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * radius, cy + Math.sin(ang) * radius, 6.5, 0, Math.PI * 2); ctx.fill();
      }
    });

    const cardX = w - 210, cardY = 115;
    ctx.fillStyle = "#f7f9fc"; ctx.strokeStyle = "#cfd4e2"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(cardX, cardY, 155, 185, 12); ctx.fill(); ctx.stroke();

    const sym = (ELEMENTS[state.p] || "X").split(" ")[0];
    const charge = state.p - state.e;
    const chargeTxt = charge === 0 ? "" : (charge === 1 ? "+" : (charge === -1 ? "−" : (charge > 0 ? `${charge}+` : `${Math.abs(charge)}−`)));

    ctx.fillStyle = "#323338"; ctx.font = "bold 18px sans-serif";
    ctx.fillText(`${state.p + state.n}`, cardX + 16, cardY + 34);
    ctx.fillText(`${state.p}`, cardX + 16, cardY + 165);

    ctx.font = "bold 54px sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#0073ea";
    ctx.fillText(sym, cardX + 78, cardY + 115);

    if (chargeTxt) {
      ctx.font = "bold 20px sans-serif"; ctx.fillStyle = charge > 0 ? "#e2445c" : "#00ca72";
      ctx.fillText(chargeTxt, cardX + 128, cardY + 55);
    }
    ctx.textAlign = "start";
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
