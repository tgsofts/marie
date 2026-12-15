const SimMolarity = (() => {
  const state = { solute: "cuso4", moles: 0.4, vol: 1.0, running: false };

  const SOLUTES = {
    cuso4: { mw: 159.6, maxM: 1.4, rgb: "0, 115, 234" },
    kmno4: { mw: 158.0, maxM: 0.5, rgb: "162, 93, 220" }
  };

  function getControls(t) {
    return [
      {
        key: "solute", label: t.soluteType, type: "toggle", val: state.solute,
        options: [
          { value: "cuso4", label: t.soluteCuSO4 },
          { value: "kmno4", label: t.soluteKMnO4 }
        ]
      },
      { key: "moles", label: t.soluteAmount, min: 0.1, max: 2.0, step: 0.1, unit: "mol", val: state.moles },
      { key: "vol", label: t.waterVol, min: 0.2, max: 1.5, step: 0.1, unit: "L", val: state.vol }
    ];
  }

  function setParam(key, val) {
    state[key] = key === "solute" ? val : parseFloat(val);
    const info = SOLUTES[state.solute];
    if (state.moles / state.vol > info.maxM) SoundFX.thud();
  }

  function reset(playSound = true) {
    state.solute = "cuso4"; state.moles = 0.4; state.vol = 1.0;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() { SoundFX.pop(520); return false; }

  function calc() {
    const info = SOLUTES[state.solute];
    const rawM = state.moles / state.vol;
    const saturated = rawM > info.maxM;
    const effectiveM = Math.min(rawM, info.maxM);
    const mass = state.moles * info.mw;
    const excessMoles = saturated ? (rawM - info.maxM) * state.vol : 0;
    return { effectiveM, mass, saturated, excessMoles, info };
  }

  function getMetrics(t) {
    const c = calc();
    return [
      { label: t.molarityVal, value: `${c.effectiveM.toFixed(2)} M` },
      { label: t.soluteMass, value: `${c.mass.toFixed(1)} g` },
      { label: t.saturationStatus, value: c.saturated ? t.satStatus : t.unsatStatus }
    ];
  }

  function update() { return false; }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const c = calc();
    const bx = w / 2, bBot = 375, bW = 240, maxH = 260;
    const liqH = 40 + (state.vol / 1.5) * (maxH - 40);

    // צבע התמיסה בהתאם לריכוז
    const alpha = Math.min(0.88, 0.12 + (c.effectiveM / c.info.maxM) * 0.76);
    ctx.fillStyle = `rgba(${c.info.rgb}, ${alpha})`;
    ctx.fillRect(bx - bW / 2 + 3, bBot - liqH, bW - 6, liqH - 3);

    // משקע בתחתית אם התמיסה רוויה
    if (c.saturated) {
      ctx.fillStyle = `rgb(${c.info.rgb})`;
      const dots = Math.min(45, Math.round(c.excessMoles * 35));
      for (let i = 0; i < dots; i++) {
        const dx = bx - bW / 2 + 16 + ((i * 37) % (bW - 32));
        const dy = bBot - 7 - Math.floor(i / 12) * 5;
        ctx.beginPath();
        ctx.arc(dx, dy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // קווי שנתות על הכוס הכימית
    ctx.strokeStyle = "#323338"; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(bx - bW / 2, bBot - maxH - 20);
    ctx.lineTo(bx - bW / 2, bBot);
    ctx.lineTo(bx + bW / 2, bBot);
    ctx.lineTo(bx + bW / 2, bBot - maxH - 20);
    ctx.stroke();

    ctx.fillStyle = "#323338"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(`C = ${c.effectiveM.toFixed(2)} mol/L (M)`, bx, bBot - liqH - 16);
    ctx.textAlign = "start";
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
