const SIM_PRESETS = {
  gas: [
    { he: "תנאי תקן (STP)", en: "Standard (STP)", params: { temp: 273, vol: 22.4, moles: 1.0 } },
    { he: "חימום בוכנה (600K)", en: "High Temp (600K)", params: { temp: 600, vol: 20, moles: 1.5 } },
    { he: "דחיסת נפח (לחץ גבוה)", en: "Compressed Volume", params: { temp: 350, vol: 8, moles: 2.0 } }
  ],
  titration: [
    { he: "נקודת שקילות (pH 7)", en: "Equivalence Point", params: { acidM: 0.1, baseM: 0.1, baseVol: 25 } },
    { he: "עודף חומצה", en: "Acid Excess", params: { acidM: 0.2, baseM: 0.1, baseVol: 15 } },
    { he: "עודף בסיס (ורוד חזק)", en: "Base Excess", params: { acidM: 0.1, baseM: 0.15, baseVol: 35 } }
  ],
  balance: [
    { he: "סינתזת מים", en: "Water Synthesis", params: { rxn: "water", a: 2, b: 1, c: 2, d: 1 } },
    { he: "תהליך הבר (אמוניה)", en: "Haber Ammonia", params: { rxn: "ammonia", a: 1, b: 3, c: 2, d: 1 } },
    { he: "שריפת מתאן", en: "Methane Combustion", params: { rxn: "methane", a: 1, b: 2, c: 1, d: 2 } }
  ],
  atom: [
    { he: "פחמן-12 ניטרלי", en: "Neutral Carbon-12", params: { p: 6, n: 6, e: 6 } },
    { he: "יון נתרן חיובי (Na⁺)", en: "Sodium Ion (Na⁺)", params: { p: 11, n: 12, e: 10 } },
    { he: "יון חמצן שלילי (O²⁻)", en: "Oxide Ion (O²⁻)", params: { p: 8, n: 8, e: 10 } }
  ],
  kinetics: [
    { he: "תגובה איטית (קר וללא זרז)", en: "Slow (Cold, No Cat)", params: { catalyst: 0, temp: 280, conc: 1.0 } },
    { he: "הוספת זרז (האצה מיידית)", en: "With Catalyst", params: { catalyst: 1, temp: 300, conc: 1.5 } },
    { he: "טמפרטורה וריכוז גבוהים", en: "Hot & Concentrated", params: { catalyst: 1, temp: 520, conc: 2.5 } }
  ],
  molarity: [
    { he: "תמיסת נחושת מהולה", en: "Dilute CuSO₄", params: { solute: "cuso4", moles: 0.2, vol: 1.0 } },
    { he: "אשלגן פרמנגנט מרוכז", en: "Concentrated KMnO₄", params: { solute: "kmno4", moles: 0.4, vol: 0.8 } },
    { he: "תמיסה רוויה (משקע)", en: "Saturated Solution", params: { solute: "cuso4", moles: 1.8, vol: 0.6 } }
  ],
  vsepr: [
    { he: "מתאן CH₄ (טטראדר)", en: "Methane CH₄", params: { bonded: 4, lone: 0 } },
    { he: "מים H₂O (זוויתית)", en: "Water H₂O", params: { bonded: 2, lone: 2 } },
    { he: "אמוניה NH₃ (פירמידה)", en: "Ammonia NH₃", params: { bonded: 3, lone: 1 } }
  ],
  equilibrium: [
    { he: "קירור המערכת (תזוזה ימינה)", en: "Cool System (Shift →)", params: { temp: 260, pressure: 2.0, extraA: 0 } },
    { he: "חימום המערכת (תזוזה שמאלה)", en: "Heat System (Shift ←)", params: { temp: 550, pressure: 1.0, extraA: 0 } },
    { he: "הגברת לחץ + הוספת מגיב", en: "High Pressure + A", params: { temp: 320, pressure: 4.5, extraA: 2 } }
  ],
  electrochem: [
    { he: "תא דניאל (Zn / Cu)", en: "Daniell Cell (Zn/Cu)", params: { anode: "Zn", cathode: "Cu" } },
    { he: "תא מגנזיום-כסף (מתח שיא)", en: "Mg / Ag High Voltage", params: { anode: "Mg", cathode: "Ag" } },
    { he: "קוטביות הפוכה (לא ספונטני)", en: "Reversed (Non-Spont)", params: { anode: "Cu", cathode: "Zn" } }
  ],
  radioactive: [
    { he: "פחמן-14 (תיארוך ארכיאולוגי)", en: "Carbon-14 Dating", params: { isotope: "C14", speed: 1.5 } },
    { he: "יוד-131 (רפואה גרעינית)", en: "Iodine-131 Medical", params: { isotope: "I131", speed: 2.5 } },
    { he: "אורניום-238 (גיאולוגיה)", en: "Uranium-238", params: { isotope: "U238", speed: 1.0 } }
  ]
};
