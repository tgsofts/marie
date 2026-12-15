\# marie — Interactive Chemistry Lab 🧪⚗️



A clean, lightweight, bilingual (Hebrew / English) interactive chemistry laboratory built with vanilla HTML, CSS, and JavaScript. Designed for teachers, students, and curious minds, featuring 10 curriculum-aligned simulations, tactile Web Audio sound effects, quick experiment presets, and instant URL-based experiment sharing.



🔗 \*\*Live Demo:\*\* https://github.io  

⚡ \*\*Companion Physics Lab:\*\* \[albert — Interactive Physics Lab](https://github.io)



\## ✨ Current Features

\- \*\*10 Interactive Simulations:\*\* Covering key high-school chemistry topics across gas laws, acid-base titration, stoichiometry, atomic structure, kinetics, solutions, molecular geometry, equilibrium, electrochemistry, and nuclear decay.

\- \*\*Quick Experiment Presets (`presets.js`):\*\* One-click scenario chips (e.g., \*Standard STP\*, \*Equivalence Point\*, \*Haber Ammonia\*, \*Daniell Cell\*, \*Carbon-14 Dating\*) to jump straight into core chemical phenomena.

\- \*\*Clean Monday-Inspired UI \& Mobile-First Navigation:\*\* Light, colorful, card-based interface with smooth horizontal tab scrolling on mobile, real-time metrics, and formulas.

\- \*\*Bilingual Support (HE / EN):\*\* Full RTL/LTR switching with localized chemistry terminology.

\- \*\*Tactile Sound FX (`sound.js`):\*\* Procedural Web Audio API clicks, pops, chimes, and feedback (zero external audio files).

\- \*\*Share with a Friend:\*\* Generates a direct URL encoding the active simulation and all current slider parameters.

\- \*\*Zero Dependencies:\*\* Runs directly in any browser or via GitHub Pages.



\## 📂 Project Structure

```text

marie/

├── index.html            # Main layout, tabs, and footer

├── style.css             # Clean light theme, mobile tab carousel, and responsive layout

├── i18n.js               # Hebrew \& English dictionary

├── sound.js              # Web Audio API tactile sound synthesizer

├── presets.js            # Quick experiment presets for all 10 simulations

├── sim-gas.js            # Simulation 1: Ideal Gas Laws (PV = nRT)

├── sim-titration.js      # Simulation 2: Acid-Base Titration \& Dynamic pH Curve

├── sim-balance.js        # Simulation 3: Balancing Chemical Equations

├── sim-atom.js           # Simulation 4: Atom Builder, Ions \& Isotopes

├── sim-kinetics.js       # Simulation 5: Reaction Kinetics \& Catalysts

├── sim-molarity.js       # Simulation 6: Solutions, Molarity \& Saturation

├── sim-vsepr.js          # Simulation 7: VSEPR Molecular Geometry \& Polarity

├── sim-equilibrium.js    # Simulation 8: Chemical Equilibrium \& Le Chatelier's Principle

├── sim-electrochem.js    # Simulation 9: Galvanic Cell \& Redox Potential

├── sim-radioactive.js    # Simulation 10: Radioactive Decay \& Half-Life

└── app.js                # Core controller, URL state sync, and animation loop

```



\## 🛠️ How to Add a New Simulation Module

1\. Create `sim-<name>.js` exporting `{ state, getControls, setParam, reset, togglePlay, getMetrics, update, draw }`.

2\. Add a `<button class="tab" data-sim="<name>">` and `<script src="sim-<name>.js">` in `index.html`.

3\. Add the matching dot color class in `style.css`.

4\. Add Hebrew \& English labels and formula strings in `i18n.js`.

5\. Add quick experiment presets for `<name>` in `presets.js`.

6\. Register `<name>` inside `SIMS`, `titleMap`, and `formulaMap` in `app.js`.



\## 💡 Future Expansion Ideas

\- \*\*Periodic Table Explorer:\*\* Interactive element properties, electronegativity, and electron configuration viewer.

\- \*\*Calorimetry \& Enthalpy:\*\* Heat transfer simulation measuring specific heat and reaction enthalpy ($\\Delta H$).

\- \*\*Export Canvas Snapshot:\*\* Download the current experiment diagram as a PNG image for worksheets.



\---



\*\*Created by tgsofts\*\*  

📞 0525914007  

✉️ tziongvili@gmail.com



