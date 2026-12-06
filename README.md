# Pitot-Static System and Flight Instruments | Virtual Measurement Laboratory

A browser-based, bilingual (**TR / EN**) interactive measurement laboratory developed for the course **AEE 203 – Measurement Techniques and Instrumentation** (2026–2027 Fall Semester).

This virtual laboratory is designed to let students experience, in real time, the physical operating principles of the basic pitot-static flight instruments found in aircraft (**ASI**, **Barometric Altimeter** and **Vertical Speed Indicator / VSI**), as well as static and dynamic measurement errors (zero drift/bias, density difference, first-order time-constant lag) and pneumatic blockage failures, and to verify them analytically.

> **Live Demo (GitHub Pages):** [https://ilkerkok001.github.io/pitot-static-lab/](https://ilkerkok001.github.io/Pitot-Static-System-Flight-Instruments/)

---

## Key Features

* **Live Cockpit and Pneumatic Bench Simulator (`#sim`)**
  * **3 Interactive SVG Flight Instruments:** Airspeed Indicator (ASI), Barometric Altimeter with Kollsman window, and Vertical Speed Indicator (VSI) with first-order lag.
  * **Live Pneumatic Circuit Diagram:** Shows instantaneous pressures and blockage/trapped-pressure states on the total pressure (P<sub>t</sub>), static pressure (P<sub>s</sub>), drain hole and alternate static valve using color codes.
  * **Full Control Panel:** True airspeed (TAS), altitude (h), rate of climb/descent (RoC), true QNH, ISA temperature deviation (ΔT), Kollsman setting, VSI time constant (τ) and 4 independent failure-injection switches.
  * **8 Ready-Made Lesson Scenarios (Presets):** Normal level flight, IAS/TAS divergence at 10,000 ft, 20 hPa incorrect QNH error, VSI step test, Pitot blockage, Pitot + drain icing, Static port blockage, and Alternate static source.
* **8-Section Structured Educational Content**
  1. What Does the Pitot-Static System Measure? (P<sub>t</sub>, P<sub>s</sub>, q and the ISA atmosphere)
  2. The Measurement Chain and Internal Structure of the Three Instruments (passive, deflection-type, analog classification)
  3. Altimeter, Kollsman Setting (QNH) and Systematic Error (*Zero Drift / Bias*)
  4. Airspeed Indicator (ASI): Why Do IAS and TAS Differ?
  5. Vertical Speed Indicator (VSI) and First-Order Dynamic Lag (τ) — *with a live HTML5 Canvas step-response plot*
  6. Blockage and Failure Scenarios Comparison Matrix
  7. Structured Test Procedure, Live Independent Analytical Validation and Model Limitations
  8. 6-Question Failure Diagnosis and Theory Quiz with Feedback
* **Bilingual Support (TR / EN):** With a single click in the top menu, all static content, telemetry units (`ft/dk` ↔ `ft/min`), warning messages, plots and the quiz instantly switch between Turkish and English.
* **Zero Dependencies:** Requires no external libraries or build tools; runs offline with pure HTML5, CSS3 and Vanilla JavaScript.

---

## Physical and Mathematical Model

The simulator computes all instruments from real-time physics equations rather than static visuals.

### ISA Troposphere Static Pressure Model (h ≤ 36,089 ft)

```text
Ps(h) = P0 · (1 − L·h / T0) ^ ( g / (R·L) )
```

Here L = 0.0065 K/m, g = 9.80665 m/s², R = 287.05287 J/(kg·K) and g/(R·L) ≈ 5.25588.

### Incompressible Bernoulli and Indicated Airspeed (M < 0.3)

```text
q = Pt − Ps = ½ · ρ · V_TAS²

V_IAS = √( 2 · q_meas / ρ0 )
```

Here ρ<sub>0</sub> = 1.225 kg/m³ is the standard sea-level air density.

### VSI First-Order Dynamic Response Model

```text
τ · d(VSI_indicated)/dt + VSI_indicated = VSI_true
```

Analytical solution for a step climb input:

```text
VSI(t) = RoC · (1 − e^(−t/τ))
```

At t = τ, the indicator reaches 63.2% of the true value.

### Pneumatic Failure Logic

* **Pitot blocked, drain open:** P<sub>t,line</sub> = P<sub>s</sub> ⇒ q<sub>meas</sub> = 0 ⇒ ASI = 0 kt.
* **Pitot + drain blocked:** P<sub>t,line</sub> locks at its value at the moment of blockage (P<sub>t,trapped</sub>); since P<sub>s</sub> changes with altitude, the ASI behaves like an altimeter.
* **Static port blocked:** P<sub>s,line</sub> locks; the altimeter freezes, the VSI decays to zero, and in a climb the ASI reads lower than the actual speed.

---

## Independent Validation

The **"Verify with Simulator"** tool in Section 7 compares the physics engine live against 4 independent analytical hand calculations:

| Case | Inputs | Analytical Hand Calculation | Concept Verified |
| :--- | :--- | :--- | :--- |
| **V1** | h = 0 ft, TAS = 100 kt, QNH = 1013.25 hPa | q = 16.21 hPa, IAS = 100.0 kt | Sea-level calibration |
| **V2** | h = 10,000 ft, TAS = 150 kt, ISA | P<sub>s</sub> = 696.82 hPa, IAS = 128.9 kt | Altitude density effect (ρ/ρ<sub>0</sub>) |
| **V3** | h = 0 ft, True QNH = 993.25, Setting = 1013.25 | Indicated Altitude = +550.9 ft | Kollsman systematic bias |
| **V4** | RoC = +1000 ft/min, τ = 6.0 s, t = 6.0 s | VSI(τ) = 632.1 ft/min (63.2%) | First-order time constant |

---

## Model Assumptions and Limitations

* **Compressibility Limit:** The ASI calculation is based on incompressible Bernoulli flow (valid for M < 0.3; a warning is shown in the telemetry table at higher speeds).
* **Atmosphere Limit:** The ISA troposphere model with a constant lapse rate (L = 0.0065 K/m) is valid up to 36,089 ft; the stratosphere is not modeled.
* **Mechanical Idealization:** Gear backlash, capsule hysteresis and angle-of-attack-dependent static position error (PEC) are neglected for pedagogical simplicity.

---

## File Structure

```text
pitot-static-lab/
├── index.html   # Page skeleton, SVG cockpit dials, pneumatic diagram and 8 educational sections
├── style.css    # Dark cockpit panel and light academic content theme (responsive design)
├── sim.js       # ISA/Bernoulli physics engine, VSI Canvas plot, validation and quiz logic
├── i18n.js      # Turkish / English (TR / EN) instant language-switching module
└── README.md    # Project documentation
```

---

## Installation and Usage

### Running Locally

1. Clone the repository or download the files into the same folder:

   ```bash
   git clone https://github.com/<your-username>/<your-repo>.git
   cd <your-repo>
   ```

2. Open the `index.html` file directly in any modern web browser **or** run it with the **Live Server** extension in VS Code.

### Publishing with GitHub Pages

1. Upload the project files to your GitHub repository (to the root directory of the `main` branch).
2. In the repository settings, go to **Settings → Pages → Source** and save the `Deploy from a branch` and `main / (root)` options.
3. Within a few minutes, the site will be accessible via the live link.

---

## Artificial Intelligence Use Record (AI Use Record)

In accordance with the AEE 203 course guidelines, generative AI tools were used to support the interface prototyping of this project, the SVG dial drawing helpers and the creation of the bilingual translation infrastructure. All physical equations (ISA barometric relation, Bernoulli equation, first-order VSI step response), units, blockage failure scenarios and the 4 reference validation points in Section 7 were checked and verified by the team members through independent hand calculations and course sources.

---

## References

* Morris, A. S., & Langari, R. (2021). *Measurement and Instrumentation: Theory and Application* (3rd ed.). Academic Press / Elsevier.
* Federal Aviation Administration (FAA). *Instrument Flying Handbook* (FAA-H-8083-15B), Chapters 5–7.
* Holman, J. P. *Experimental Methods for Engineers* (8th ed.). McGraw-Hill.

---

## Course and Team Information

* **University / Department:** Sivas University of Science and Technology – Department of Aeronautical Engineering
* **Course:** AEE 203 Measurement Techniques and Instrumentation
* **Course Instructor:** Asst. Prof. H. Amiri
* **Prepared by:** İlker Kök
