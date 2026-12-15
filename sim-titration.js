const SimTitration = (() => {
  const state = {
    acidM: 0.1,    // ריכוז HCl (נפח קבוע 25mL)
    baseM: 0.1,    // ריכוז NaOH
    baseVol: 10,   // mL שטופטפו
    running: false,
    dropY: 0
  };
  const ACID_VOL = 25; // mL

  function getControls(t) {
    return [
      { key: "acidM", label: t.acidConc, min: 0.05, max: 0.25, step: 0.05, unit: "M", val: state.acidM },
      { key: "baseM", label: t.baseConc, min: 0.05, max: 0.25, step: 0.05, unit: "M", val: state.baseM },
      { key: "baseVol", label: t.baseAdded, min: 0, max: 50, step: 0.5, unit: "mL", val: state.baseVol }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
  }

  function reset(playSound = true) {
    state.acidM = 0.1;
    state.baseM = 0.1;
    state.baseVol = 0;
    state.running = false;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    if (state.baseVol >= 50) state.baseVol = 0;
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function calcPH(vBase) {
    const molH = state.acidM * (ACID_VOL / 1000);
    const molOH = state.baseM * (vBase / 1000);
    const totalL = (ACID_VOL + vBase) / 1000;

    if (Math.abs(molH - molOH) < 1e-7) return 7.0;
    if (molH > molOH) {
      const cH = (molH - molOH) / totalL;
      return Math.max(0.5, -Math.log10(cH));
    } else {
      const cOH = (molOH - molH) / totalL;
      const pOH = -Math.log10(cOH);
      return Math.min(13.5, 14 - pOH);
    }
  }

  function getMetrics(t) {
    const ph = calcPH(state.baseVol);
    const eqVol = (state.acidM * ACID_VOL) / state.baseM;
    let status = t.stateAcidic;
    if (ph > 8.2) status = t.stateBasic;
    else if (ph >= 6.5 && ph <= 8.2) status = t.stateNeutral;

    return [
      { label: t.currentPh, value: ph.toFixed(2) },
      { label: t.eqVolume, value: `${eqVol.toFixed(1)} mL` },
      { label: t.solutionState, value: status }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    state.baseVol = Math.min(50, +(state.baseVol + dt * 4).toFixed(2));
    state.dropY = (state.dropY + dt * 160) % 55;
    if (state.baseVol >= 50) {
      state.running = false;
      SoundFX.chime();
      return true;
    }
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const ph = calcPH(state.baseVol);

    // --- צד שמאל: ביורטה וכוס כימית ---
    const bx = 180;
    // ביורטה
    ctx.strokeStyle = "#323338";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx - 14, 30, 28, 175);
    const fillH = Math.max(10, 165 * (1 - state.baseVol / 50));
    ctx.fillStyle = "rgba(0, 115, 234, 0.25)";
    ctx.fillRect(bx - 12, 30 + (175 - fillH), 24, fillH);

    // ברז הביורטה וטיפה
    ctx.fillStyle = "#0073ea";
    ctx.fillRect(bx - 18, 212, 36, 8);
    if (state.running) {
      ctx.beginPath();
      ctx.arc(bx, 226 + state.dropY, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // כוס ארלנמייר / כימית
    const beakerTop = 275, beakerBot = 395, beakerW = 130;
    // צבע אינדיקטור פנולפתלאין (שקוף בחומצה -> ורוד בבסיס מעל pH 8.2)
    let liquidColor = "rgba(180, 220, 250, 0.35)";
    if (ph > 8.2) {
      const alpha = Math.min(0.75, 0.25 + (ph - 8.2) * 0.12);
      liquidColor = `rgba(235, 52, 140, ${alpha})`;
    } else if (ph >= 6.8) {
      liquidColor = "rgba(245, 160, 200, 0.3)";
    }

    const liqH = 65 + (state.baseVol / 50) * 35;
    ctx.fillStyle = liquidColor;
    ctx.fillRect(bx - beakerW / 2 + 2, beakerBot - liqH, beakerW - 4, liqH - 2);

    ctx.strokeStyle = "#323338";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx - beakerW / 2, beakerTop);
    ctx.lineTo(bx - beakerW / 2, beakerBot);
    ctx.lineTo(bx + beakerW / 2, beakerBot);
    ctx.lineTo(bx + beakerW / 2, beakerTop);
    ctx.stroke();

    ctx.fillStyle = "#323338";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`pH = ${ph.toFixed(2)}`, bx, beakerBot - liqH / 2 + 5);
    ctx.textAlign = "start";

    // --- צד ימין: גרף עקומת טיטרציה pH מול נפח בסיס ---
    const gLeft = 360, gRight = w - 60, gTop = 55, gBot = 375;
    const gW = gRight - gLeft, gH = gBot - gTop;

    ctx.strokeStyle = "#676879";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gLeft, gTop);
    ctx.lineTo(gLeft, gBot);
    ctx.lineTo(gRight, gBot);
    ctx.stroke();

    // קו pH = 7 מקווקו
    const y7 = gBot - (7 / 14) * gH;
    ctx.strokeStyle = "#cfd4e2";
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(gLeft, y7);
    ctx.lineTo(gRight, y7);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#676879";
    ctx.font = "12px sans-serif";
    ctx.fillText("pH 7", gLeft - 34, y7 + 4);
    ctx.fillText("pH 14", gLeft - 38, gTop + 8);
    ctx.fillText("V(NaOH) mL", gRight - 75, gBot + 22);

    // שרטוט העקומה המלאה ברקע חלש
    ctx.strokeStyle = "#d0e2ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let v = 0; v <= 50; v += 0.5) {
      const px = gLeft + (v / 50) * gW;
      const py = gBot - (calcPH(v) / 14) * gH;
      if (v === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // שרטוט העקומה הפעילה עד לנפח הנוכחי
    ctx.strokeStyle = "#00ca72";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let v = 0; v <= state.baseVol; v += 0.5) {
      const px = gLeft + (v / 50) * gW;
      const py = gBot - (calcPH(v) / 14) * gH;
      if (v === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // נקודה נוכחית על הגרף
    const curX = gLeft + (state.baseVol / 50) * gW;
    const curY = gBot - (ph / 14) * gH;
    ctx.fillStyle = "#e2445c";
    ctx.beginPath();
    ctx.arc(curX, curY, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
