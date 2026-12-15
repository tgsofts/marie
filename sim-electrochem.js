const SimElectrochem = (() => {
  const state = { anode: "Zn", cathode: "Cu", electronPos: 0, running: true };

  const METALS = {
    Mg: { e0: -2.37, color: "#a25ddc", sol: "rgba(162, 93, 220, 0.14)" },
    Zn: { e0: -0.76, color: "#676879", sol: "rgba(103, 104, 121, 0.14)" },
    Fe: { e0: -0.44, color: "#ff642e", sol: "rgba(255, 100, 46, 0.14)" },
    Cu: { e0: 0.34,  color: "#d97706", sol: "rgba(0, 115, 234, 0.22)" },
    Ag: { e0: 0.80,  color: "#94a3b8", sol: "rgba(148, 163, 184, 0.16)" }
  };

  function getControls(t) {
    const opts = Object.keys(METALS).map(m => ({ value: m, label: `${m} (${METALS[m].e0 > 0 ? "+" : ""}${METALS[m].e0}V)` }));
    return [
      { key: "anode", label: t.anodeMetal, type: "toggle", val: state.anode, options: opts },
      { key: "cathode", label: t.cathodeMetal, type: "toggle", val: state.cathode, options: opts }
    ];
  }

  function setParam(key, val) {
    state[key] = val;
    if (calcVoltage() > 0) SoundFX.chime();
    else SoundFX.thud();
  }

  function reset(playSound = true) {
    state.anode = "Zn"; state.cathode = "Cu"; state.electronPos = 0; state.running = true;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function calcVoltage() {
    return +(METALS[state.cathode].e0 - METALS[state.anode].e0).toFixed(2);
  }

  function getMetrics(t) {
    const v = calcVoltage();
    const spont = v > 0;
    return [
      { label: t.cellVoltage, value: `${v > 0 ? "+" : ""}${v.toFixed(2)} V` },
      { label: t.electronFlow, value: spont ? `${state.anode} → ${state.cathode}` : "—" },
      { label: t.spontaneity, value: spont ? t.spontYes : t.spontNo }
    ];
  }

  function update(dt) {
    if (!state.running || calcVoltage() <= 0) return false;
    state.electronPos = (state.electronPos + dt * 110) % 420;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const v = calcVoltage();
    const spont = v > 0;
    const leftX = 210, rightX = w - 210, bTop = 215, bBot = 385, bW = 165;

    // שתי כוסות התמיסה
    [
      { x: leftX, metal: state.anode, sign: "−" },
      { x: rightX, metal: state.cathode, sign: "+" }
    ].forEach((side) => {
      const mInfo = METALS[side.metal];
      ctx.fillStyle = mInfo.sol;
      ctx.fillRect(side.x - bW / 2 + 3, bTop + 35, bW - 6, bBot - bTop - 38);

      ctx.strokeStyle = "#323338"; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(side.x - bW / 2, bTop); ctx.lineTo(side.x - bW / 2, bBot);
      ctx.lineTo(side.x + bW / 2, bBot); ctx.lineTo(side.x + bW / 2, bTop);
      ctx.stroke();

      // אלקטרודת מתכת
      ctx.fillStyle = mInfo.color;
      ctx.fillRect(side.x - 16, 135, 32, 210);
      ctx.fillStyle = "#fff"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(side.metal, side.x, 185);
      ctx.fillStyle = "#323338";
      ctx.fillText(`${side.metal}²⁺`, side.x, bBot - 15);
    });

    // גשר מלח מחבר בין הכוסות
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(leftX + 45, 290); ctx.lineTo(leftX + 45, 195);
    ctx.lineTo(rightX - 45, 195); ctx.lineTo(rightX - 45, 290);
    ctx.stroke();
    ctx.fillStyle = "#475569"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("Salt Bridge", w / 2, 199);

    // תיל חיצוני ווולטמטר למעלה
    ctx.strokeStyle = "#323338"; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(leftX, 135); ctx.lineTo(leftX, 70);
    ctx.lineTo(rightX, 70); ctx.lineTo(rightX, 135);
    ctx.stroke();

    // אלקטרונים נעים בתיל אם התגובה ספונטנית
    if (spont) {
      ctx.fillStyle = "#0073ea";
      for (let off = state.electronPos % 70; off < (rightX - leftX); off += 70) {
        ctx.beginPath();
        ctx.arc(leftX + off, 70, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // מד מתח (וולטמטר) במרכז
    ctx.fillStyle = "#fff"; ctx.strokeStyle = spont ? "#00ca72" : "#e2445c"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(w / 2, 70, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = spont ? "#00854d" : "#e2445c";
    ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(`${v.toFixed(2)}V`, w / 2, 75);
    ctx.textAlign = "start";
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
