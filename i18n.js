/* ==========================================================================
   TR / EN Dil Yönetimi (i18n.js)
   ========================================================================== */

   (() => {
    "use strict";
  
    let currentLang = localStorage.getItem("pitotLabLang") || "tr";
    const listeners = [];
    const trSnapshots = new Map();
  
    // Metinleri güvenli biçimde kaydedip (TR) EN karşılığına çeviren yardımcılar
    function setEl(el, enValue, mode = "text") {
      if (!el) return;
      if (!trSnapshots.has(el)) {
        if (mode === "firstText") {
          trSnapshots.set(el, el.firstChild ? el.firstChild.nodeValue : "");
        } else if (mode === "html") {
          trSnapshots.set(el, el.innerHTML);
        } else {
          trSnapshots.set(el, el.textContent);
        }
      }
      const val = currentLang === "en" ? enValue : trSnapshots.get(el);
      if (mode === "firstText") {
        if (el.firstChild) el.firstChild.nodeValue = val;
      } else if (mode === "html") {
        el.innerHTML = val;
      } else {
        el.textContent = val;
      }
    }
  
    function setList(selector, enArray, mode = "text") {
      const nodes = document.querySelectorAll(selector);
      nodes.forEach((node, i) => {
        if (enArray[i] !== undefined) setEl(node, enArray[i], mode);
      });
    }
  
    function applyStaticTranslations() {
      document.documentElement.lang = currentLang;
      document.title = currentLang === "en"
        ? "Pitot-Static System & Flight Instruments | AEE 203 Virtual Lab"
        : "Pitot-Statik Sistem ve Uçuş Göstergeleri | AEE 203 Sanal Laboratuvarı";
  
      // Üst Menü & Hero
      setEl(document.querySelector(".brand"), "AEE 203 · Pitot-Static Lab");
      setList(".nav-links a", [
        "Simulator", "1 What It Measures", "2 Inside", "3 Altimeter",
        "4 ASI", "5 VSI (τ)", "6 Faults", "7 Validation", "8 Quiz"
      ]);
      setEl(document.querySelector(".hero .badge"),
        "AEE 203 Measurement Techniques & Instrumentation");
      setEl(document.querySelector(".hero h1"), "Pitot-Static System & Flight Instruments");
      setEl(document.querySelector(".hero .lead"),
        "Explore the physics, static/dynamic errors, and pneumatic blockage failures of the Airspeed Indicator (ASI), Barometric Altimeter, and Vertical Speed Indicator (VSI) hands-on.");
  
      // Simülatör Üst Başlık & Hazır Senaryolar
      setEl(document.querySelector(".sim-header h2"), "Cockpit & Pneumatic Bench Simulator");
      setEl(document.querySelector(".sim-sub"),
        "Change flight conditions or inject blockage faults; observe the real-time response of all three instruments and pressure lines.");
      setEl(document.getElementById("btnReset"), "↺ Default Setup");
      setEl(document.querySelector(".preset-label"), "Lesson Preset:");
      setList(".preset-btn", [
        "Normal Level Flight (SL)",
        "10,000 ft: IAS vs TAS",
        "Wrong QNH (Low Pressure)",
        "VSI Step Test (τ)",
        "Fault: Pitot Blocked",
        "Fault: Pitot + Drain (Ice)",
        "Fault: Static Port Blocked",
        "Alternate Static Source"
      ]);
  
      // 3 Gösterge Başlığı & VSI Birimi
      setList(".gauge-title", [
        "Airspeed Indicator (ASI)",
        "Barometric Altimeter",
        "Vertical Speed Indicator (VSI)"
      ]);
      const gaugeUnits = document.querySelectorAll(".gauge-card .readout-unit");
      if (gaugeUnits[2]) setEl(gaugeUnits[2], "ft/min");
  
      // Pnömatik Devre Şeması Sabit Etiketleri
      setEl(document.querySelector(".plumbing-header > span"), "Live Pneumatic Pressure Lines & Blockage Status");
      setList(".legend .leg-item", [
        '<i class="dot dot-pt"></i> Total Pressure (P<sub>t</sub>)',
        '<i class="dot dot-ps"></i> Static Pressure (P<sub>s</sub>)',
        '<i class="dot dot-err"></i> Blocked / Trapped Pressure'
      ], "html");
      setList(".plumbing-svg .node-title", ["PITOT TUBE", "STATIC PORT"]);
      setList(".plumbing-svg .inst-title", ["ASI", "ALTIMETER", "VERTICAL SPEED (VSI)"]);
      setList(".plumbing-svg .inst-sub", [
        "Diaphragm: Pₜ − Pₛ",
        "Aneroid Capsule",
        "Diaphragm + Metering Leak"
      ]);
      setEl(document.querySelector("#badgePitotBlock text"), "✕ BLOCKED");
      setEl(document.querySelector("#badgeStaticBlock text"), "✕ BLOCKED");
  
      // Kontrol ve Telemetri Başlıkları
      setList(".ctrl-panel h3", [
        "Flight Conditions (True Input)",
        "Pilot Settings & Fault Injection",
        "Live Telemetry & Measurement Errors"
      ]);
      setList(".ctrl-panel .ctrl-row label", [
        "True Airspeed (TAS) ",
        "True Altitude (h) ",
        "Vertical Speed (Climb/Descent) ",
        "True Sea-Level Pressure (QNH) ",
        "ISA Temperature Deviation (ΔT) ",
        "Altimeter Kollsman Setting ",
        "VSI Time Constant (τ) "
      ], "firstText");
      setList(".fault-switches .switch-row span", [
        "Pitot Inlet Blocked (Ice / Bug / Cover)",
        "Pitot Drain Hole Blocked",
        "Main Static Port Blocked",
        "Alternate Static Source Open (Cabin Air)"
      ]);
      setList(".tele-table tbody tr td:first-child", [
        "Ambient Static Pressure (P<sub>s</sub>)",
        "True Total Pressure (P<sub>t</sub>)",
        "Measured Differential Pressure (q<sub>meas</sub>)",
        "Air Density (ρ) / Temperature",
        "Mach Number (Incompressible &lt; 0.3)",
        "ASI Difference (IAS − TAS)",
        "Altimeter Error (Indicated − True)",
        "VSI Dynamic Lag Error"
      ], "html");
  
      // --- BÖLÜM 1 ---
      setEl(document.querySelector("#sec1 h2"), "1. What Does the Pitot-Static System Measure?");
      setEl(document.querySelector("#sec1 > p"),
        "The three fundamental aerodynamic quantities required for safe flight — <strong>airspeed</strong>, <strong>altitude</strong>, and <strong>vertical speed</strong> — are derived directly from outside air pressure measured at two distinct ports on the airframe:", "html");
      setList("#sec1 ul li", [
        "<strong>Static Pressure (P<sub>s</sub>):</strong> Sampled from flush side ports perpendicular to the airflow. It represents ambient undisturbed atmospheric pressure and decreases with altitude.",
        "<strong>Total (Stagnation) Pressure (P<sub>t</sub>):</strong> Sampled at the tip of the forward-facing pitot tube, where incoming air is brought to rest, combining static and dynamic pressure.",
        "<strong>Dynamic Pressure (q):</strong> The difference between total and static pressure, directly governed by the aircraft's airspeed."
      ], "html");
      setEl(document.querySelector("#sec1 .eq-box"),
        '<strong>Bernoulli Equation (Incompressible, M &lt; 0.3):</strong> &nbsp; P<sub>t</sub> = P<sub>s</sub> + q = P<sub>s</sub> + ½ · ρ · V<sub>TAS</sub><sup>2</sup><br /><strong>ISA Troposphere Pressure Model (h ≤ 36,089 ft):</strong> &nbsp; P<sub>s</sub>(h) = P<sub>0</sub> · (1 − L·h / T<sub>0</sub>)<sup>g / (R·L)</sup><span class="eq-note">(L = 0.0065 K/m, g/(R·L) ≈ 5.25588, R = 287.05 J/kg·K)</span>', "html");
  
      // --- BÖLÜM 2 ---
      setEl(document.querySelector("#sec2 h2"), "2. Measurement Chain & Inside the Three Instruments");
      setEl(document.querySelector("#sec2 > p"),
        "The general measurement system architecture covered in AEE 203 (<em>primary sensor → conversion element → signal processing → display</em>) is realized purely mechanically in classic flight instruments. Because they draw energy directly from fluid pressure without external power, indicate via pointer deflection, and display continuous values, they are classified as <strong>passive</strong>, <strong>deflection-type</strong>, and <strong>analog</strong> instruments.", "html");
      setList("#sec2 .chain-step strong", [
        "Primary Sensor", "Conversion Element", "Signal Processing", "Display"
      ]);
      setList("#sec2 .chain-step p", [
        "Pitot tube (Pₜ) and static port (Pₛ)",
        "Aneroid capsule or differential diaphragm (Pressure → Displacement)",
        "Gear/lever linkage, bimetallic temp compensation, VSI capillary leak",
        "Cockpit dial and pointer (kt, ft, ft/min)"
      ]);
      setList("#sec2 .data-table th", [
        "Instrument", "Connected Lines", "Internal Sensing Element", "Measured Quantity", "Dynamic Characteristic"
      ]);
      setList("#sec2 .data-table tbody td", [
        "<strong>ASI (Airspeed)</strong>", "P<sub>t</sub> + P<sub>s</sub>", "Differential diaphragm (P<sub>t</sub> inside, P<sub>s</sub> in case)", "q = P<sub>t</sub> − P<sub>s</sub>", "Approx. 0th / fast 2nd-order",
        "<strong>Altimeter</strong>", "P<sub>s</sub> only", "Evacuated aneroid capsule stack", "Absolute P<sub>s</sub>", "Low lag + mechanical hysteresis",
        "<strong>VSI (Vertical Speed)</strong>", "P<sub>s</sub> only", "Diaphragm + calibrated metering leak", "dP<sub>s</sub>/dt (Rate of pressure change)", "<strong>1st-order lag (τ ≈ 6–9 s)</strong>"
      ], "html");
  
      // --- BÖLÜM 3 ---
      setEl(document.querySelector("#sec3 h2"), "3. Altimeter, Kollsman Setting (QNH) & Systematic Bias");
      setEl(document.querySelector("#sec3 > p"),
        "An altimeter does not measure height above ground directly; it measures static pressure (P<sub>s</sub>) and maps it to altitude using the standard atmosphere model. When local sea-level pressure (true QNH) changes and the pilot forgets to update the Kollsman window, the instrument exhibits a constant <strong>zero drift (bias)</strong> across all altitudes.", "html");
      setEl(document.querySelector("#sec3 .callout"),
        '<strong>Critical Aviation Rule ("High to Low, Look Out Below"):</strong> When true QNH drops from 1013.25 hPa to 993.25 hPa (low-pressure area) while the altimeter remains set to 1013.25 hPa, the instrument interprets the lower pressure as a higher altitude. Near sea level, <strong>1 hPa error ≈ 27.5 ft</strong>; a 20 hPa error leaves the aircraft flying <strong>~550 ft lower than indicated</strong>. Flying into air much colder than ISA causes the same hazardous over-reading.', "html");
      setEl(document.querySelector("#sec3 .btn-load"), "↗ Load on Simulator: 20 hPa Wrong QNH Scenario");
  
      // --- BÖLÜM 4 ---
      setEl(document.querySelector("#sec4 h2"), "4. Airspeed Indicator (ASI): Why IAS Differs from TAS");
      setList("#sec4 > p", [
        "The airspeed indicator senses dynamic pressure (q = ½·ρ·V<sub>TAS</sub><sup>2</sup>), but its mechanical scale is calibrated exclusively for standard sea-level air density (<strong>ρ<sub>0</sub> = 1.225 kg/m³</strong>):",
        "As altitude increases, air density (ρ) decreases. At <strong>10,000 ft</strong>, density drops to roughly 73.8% of sea-level density (ρ ≈ 0.905 kg/m³). Consequently, an aircraft flying at <strong>150 kt TAS</strong> reads approximately <strong>128.9 kt IAS</strong>. This is not an instrument fault: aerodynamic lift and stall speed depend on the exact same dynamic pressure, making IAS the pilot's primary aerodynamic safety reference."
      ], "html");
      setEl(document.querySelector("#sec4 .btn-load"), "↗ Load on Simulator: 10,000 ft IAS / TAS Divergence");
  
      // --- BÖLÜM 5 ---
      setEl(document.querySelector("#sec5 h2"), "5. Vertical Speed Indicator (VSI) & 1st-Order Dynamic Lag (τ)");
      setList("#sec5 > p", [
        "In a VSI, static pressure enters the diaphragm instantaneously, while the sealed instrument case equalizes slowly through a <strong>calibrated capillary metering leak</strong>. During a climb, the pressure lag between diaphragm and case deflects the needle. This pneumatic resistance–volume (RC) pair obeys the exact <strong>first-order instrument</strong> differential equation taught in Week 4:",
        "The time constant <strong>τ</strong> is the time required after a sudden climb starts for the needle to reach <strong>63.2%</strong> of the true vertical speed. Settling to within 95%–99% takes 3τ to 5τ. Adjust τ below to observe the step-response lag:"
      ], "html");
      setEl(document.querySelector("#sec5 .eq-box"),
        'τ · d(VSI<sub>ind</sub>)/dt + VSI<sub>ind</sub> = VSI<sub>true</sub> &nbsp;&nbsp;&nbsp;⇒&nbsp;&nbsp;&nbsp; Step Response: &nbsp; VSI(t) = RoC · (1 − e<sup>−t / τ</sup>)', "html");
      setList("#sec5 .mini-controls label", [
        "Time Constant (τ): ",
        "Step Climb Rate (RoC): "
      ], "firstText");
      setEl(document.querySelector("#sec5 .btn-load"), "↗ Load on Simulator: Live VSI Step Test");
  
      // --- BÖLÜM 6 ---
      setEl(document.querySelector("#sec6 h2"), "6. Blockage & Failure Scenarios (Fault Analysis)");
      setEl(document.querySelector("#sec6 > p"),
        "Icing, insects, or forgotten pitot covers can trap pressure inside pneumatic lines and make cockpit gauges display convincing yet dangerously false readings. Review each failure mode below and test it directly on the simulator:");
      setList("#sec6 .fault-matrix th", [
        "Failure Scenario", "ASI (Airspeed)", "Altimeter", "VSI (Vertical Speed)", "Test"
      ]);
      const faultRowsEn = [
        [
          '<strong>Pitot Inlet Blocked</strong><br /><span class="muted">(Drain hole remains open)</span>',
          '<strong>Drops to 0 kt</strong> (P<sub>t</sub> vents to P<sub>s</sub> via drain)',
          'Normal', 'Normal', 'Load'
        ],
        [
          '<strong>Pitot + Drain Blocked</strong><br /><span class="muted">(Severe icing)</span>',
          '<strong>Acts like an altimeter:</strong> Over-reads in climb, under-reads in descent!',
          'Normal', 'Normal', 'Load'
        ],
        [
          '<strong>Main Static Port Blocked</strong><br /><span class="muted">(P<sub>s</sub> trapped in line)</span>',
          '<strong>Under-reads</strong> in climb, <strong>over-reads</strong> in descent',
          '<strong>Freezes at blockage altitude</strong>',
          '<strong>Drops to 0 ft/min</strong>',
          'Load'
        ],
        [
          '<strong>Alternate Static Open</strong><br /><span class="muted">(Unpressurized cabin air)</span>',
          'Reads slightly <strong>high</strong> (lower cabin pressure)',
          'Reads slightly <strong>high</strong>',
          'Momentary climb kick on opening, then normal',
          'Load'
        ]
      ];
      document.querySelectorAll("#sec6 .fault-matrix tbody tr").forEach((tr, r) => {
        const tds = tr.querySelectorAll("td");
        for (let c = 0; c < 4; c++) setEl(tds[c], faultRowsEn[r][c], "html");
        setEl(tds[4].querySelector(".btn-mini"), faultRowsEn[r][4], "text");
      });
  
      // --- BÖLÜM 7 ---
      setEl(document.querySelector("#sec7 h2"), "7. Test Procedure, Independent Validation & Model Limitations");
      setList("#sec7 h3", [
        "Structured Laboratory Test Workflow",
        "Independent Analytical Validation (Hand Calculation vs. Simulator)",
        "Model Assumptions & Limitations"
      ]);
      setList("#sec7 ol li", [
        "<strong>Understand:</strong> Reset the simulator to <em>Default Setup</em>; verify P<sub>t</sub>, P<sub>s</sub>, q units and zero-error baseline.",
        "<strong>Predict:</strong> Before changing sliders, calculate by hand whether IAS at 10,000 ft and 150 kt TAS will be higher or lower than 150 kt.",
        "<strong>Execute &amp; Modify:</strong> At 4,000 ft, inject <em>Pitot + Drain Blocked</em> and command +1,000 ft/min climb; observe ASI rising artificially while TAS stays constant.",
        "<strong>Validate &amp; Explain:</strong> Run the independent validation check below to compare hand-calculated analytical targets against the simulator engine."
      ], "html");
      setEl(document.querySelector("#sec7 > p"),
        'The four reference operating points below were solved independently using ISA barometric equations, Bernoulli\'s equation, and the 1st-order step response. Click <strong>"Validate Against Simulator"</strong> to run the physics engine live and verify the relative error:', "html");
      setEl(document.getElementById("btnValidate"), "✓ Validate 4 Reference Points Against Simulator");
      setList("#sec7 .data-table th", [
        "Validation Case", "Inputs", "Analytical Hand Calculation", "Simulator Output", "Deviation"
      ]);
      const valRowsEn = [
        ["<strong>V1 · Sea-Level Reference</strong>", "h = 0 ft, TAS = 100 kt, QNH = 1013.25", "q = 16.21 hPa, IAS = 100.0 kt"],
        ["<strong>V2 · High-Altitude Density Effect</strong>", "h = 10,000 ft, TAS = 150 kt, ISA", "P<sub>s</sub> = 696.82 hPa, IAS = 128.9 kt"],
        ["<strong>V3 · Kollsman QNH Bias Test</strong>", "h = 0 ft, True QNH = 993.25, Set = 1013.25", "Indicated Alt = +550.9 ft"],
        ["<strong>V4 · VSI 1st-Order Time Constant</strong>", "RoC = +1,000 ft/min, τ = 6.0 s, t = 6.0 s", "VSI(τ) = 632.1 ft/min (63.2%)"]
      ];
      document.querySelectorAll("#validationBody tr").forEach((tr, r) => {
        const tds = tr.querySelectorAll("td");
        for (let c = 0; c < 3; c++) setEl(tds[c], valRowsEn[r][c], "html");
      });
      setList("#sec7 ul li", [
        "<strong>Incompressible Flow Limit:</strong> The ASI model uses incompressible Bernoulli flow (valid for M &lt; 0.3; the telemetry panel flags compressibility effects at higher Mach numbers).",
        "<strong>Troposphere Ceiling:</strong> The ISA model uses a constant lapse rate (L = 0.0065 K/m) valid below 36,089 ft; stratospheric constant-temperature layers are not modeled.",
        "<strong>Mechanical Idealization:</strong> Gear backlash, aneroid hysteresis, and angle-of-attack static position error (PEC) are omitted for clarity."
      ], "html");
  
      // --- BÖLÜM 8 & FOOTER ---
      setEl(document.querySelector("#sec8 h2"), "8. Check Yourself (Fault Diagnosis & Theory Quiz)");
      setEl(document.querySelector("#sec8 > p"), "Choose an answer for each question to see whether it is right and why.");
      setEl(document.getElementById("btnQuizReset"), "↺ Restart Quiz");
  
      setList(".footer p", [
        "<strong>AEE 203 Measurement Techniques &amp; Instrumentation</strong> · Pitot-Static System Virtual Measurement Laboratory",
        "References: Morris &amp; Langari (3rd ed.), FAA-H-8083-15B Instrument Flying Handbook. This simulator is an educational model; all pressures and indications are computed in real time from ISA and Bernoulli equations."
      ], "html");
  
      // Dil butonlarının aktif görünümünü güncelle
      document.querySelectorAll(".lang-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.lang === currentLang);
      });
    }
  
    function setLang(lang) {
      if (lang !== "tr" && lang !== "en") return;
      currentLang = lang;
      localStorage.setItem("pitotLabLang", lang);
      applyStaticTranslations();
      listeners.forEach((fn) => fn(currentLang));
    }
  
    function initI18n() {
      document.querySelectorAll(".lang-btn").forEach((btn) => {
        btn.addEventListener("click", () => setLang(btn.dataset.lang));
      });
      applyStaticTranslations();
    }
  
    window.AppI18n = {
      getLang: () => currentLang,
      setLang,
      onChange: (fn) => listeners.push(fn),
      init: initI18n
    };
  })();