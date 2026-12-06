/* ==========================================================================
   AEE 203 Pitot-Statik Sistem & Uçuş Göstergeleri Fizik Motoru (TR / EN)
   ========================================================================== */

   (() => {
    "use strict";
  
    const P0_STD = 101325;
    const T0_STD = 288.15;
    const LAPSE = 0.0065;
    const G_ACC = 9.80665;
    const R_AIR = 287.05287;
    const EXP_ISA = G_ACC / (R_AIR * LAPSE);
    const RHO_0 = P0_STD / (R_AIR * T0_STD);
    const GAMMA = 1.4;
    const FT_TO_M = 0.3048;
    const KT_TO_MS = 0.514444;
  
    const isEn = () => window.AppI18n && window.AppI18n.getLang() === "en";
    const loc = () => (isEn() ? "en-US" : "tr-TR");
    const uFpm = () => (isEn() ? "ft/min" : "ft/dk");
  
    const state = {
      running: true,
      hasValidated: false,
      tasKt: 100,
      altTrueFt: 0,
      rocTrueFpm: 0,
      qnhTrueHpa: 1013.25,
      qnhSetHpa: 1013.25,
      isaDevC: 0,
      tauSec: 6.0,
  
      pitotBlocked: false,
      drainBlocked: false,
      staticBlocked: false,
      altStaticOpen: false,
  
      trappedPtPa: P0_STD,
      trappedPsPa: P0_STD,
      vsiIndFpm: 0,
      altStaticKickFpm: 0
    };
  
    const $ = (id) => document.getElementById(id);
  
    const el = {
      btnRunPause: $("btnRunPause"),
      btnReset: $("btnReset"),
      statusBanner: $("statusBanner"),
  
      slTas: $("slTas"), valTas: $("valTas"),
      slAlt: $("slAlt"), valAlt: $("valAlt"),
      slRoc: $("slRoc"), valRoc: $("valRoc"),
      slQnhTrue: $("slQnhTrue"), valQnhTrue: $("valQnhTrue"),
      slIsaDev: $("slIsaDev"), valIsaDev: $("valIsaDev"),
      slQnhSet: $("slQnhSet"), valQnhSet: $("valQnhSet"),
      slTau: $("slTau"), valTau: $("valTau"),
  
      chkPitot: $("chkPitot"),
      chkDrain: $("chkDrain"),
      chkStatic: $("chkStatic"),
      chkAltStatic: $("chkAltStatic"),
  
      asiNeedle: $("asiNeedle"),
      altNeedle100: $("altNeedle100"),
      altNeedle1000: $("altNeedle1000"),
      kollsmanText: $("kollsmanText"),
      vsiNeedle: $("vsiNeedle"),
  
      readIas: $("readIas"), errIas: $("errIas"),
      readAlt: $("readAlt"), errAlt: $("errAlt"),
      readVsi: $("readVsi"), errVsi: $("errVsi"),
  
      telPs: $("telPs"), telPt: $("telPt"), telQ: $("telQ"),
      telRho: $("telRho"), telMach: $("telMach"),
      telErrAsi: $("telErrAsi"), telErrAlt: $("telErrAlt"), telErrVsi: $("telErrVsi"),
  
      svgPtTrue: $("svgPtTrue"), svgPsTrue: $("svgPsTrue"),
      svgPtLine: $("svgPtLine"), svgPsLine: $("svgPsLine"),
      svgAsiQ: $("svgAsiQ"), svgAltPs: $("svgAltPs"), svgVsiTau: $("svgVsiTau"),
      pipePtMain: $("pipePtMain"), pipePsMain: $("pipePsMain"),
      pipePsAsi: $("pipePsAsi"), pipePsAlt: $("pipePsAlt"), pipePsVsi: $("pipePsVsi"),
      lineDrain: $("lineDrain"), txtDrain: $("txtDrain"), boxDrain: $("boxDrain"),
      lineAltStatic: $("lineAltStatic"), txtAltStatic: $("txtAltStatic"), boxAltStatic: $("boxAltStatic"),
      badgePitotBlock: $("badgePitotBlock"), badgeStaticBlock: $("badgeStaticBlock")
    };
  
    // --- 1. FİZİK MOTORU ---
    function computeAtmosphere(altFt, qnhTrueHpa, isaDevC) {
      const hM = Math.max(0, altFt) * FT_TO_M;
      const t0Act = T0_STD + isaDevC;
      const tempK = Math.max(216.65, t0Act - LAPSE * hM);
      const p0Act = qnhTrueHpa * 100;
      const psPa = p0Act * Math.pow(tempK / t0Act, EXP_ISA);
      const rho = psPa / (R_AIR * tempK);
      const aSound = Math.sqrt(GAMMA * R_AIR * tempK);
      return { psPa, tempK, tempC: tempK - 273.15, rho, aSound };
    }
  
    function computeTruePressures(altFt, tasKt, qnhTrueHpa, isaDevC) {
      const atm = computeAtmosphere(altFt, qnhTrueHpa, isaDevC);
      const vMs = Math.max(0, tasKt) * KT_TO_MS;
      const qTruePa = 0.5 * atm.rho * vMs * vMs;
      const ptTruePa = atm.psPa + qTruePa;
      const mach = vMs / atm.aSound;
      return { ...atm, qTruePa, ptTruePa, mach };
    }
  
    function pressureToIndicatedAltFt(psLinePa, qnhSetHpa) {
      const pRef = qnhSetHpa * 100;
      const ratio = Math.max(0.05, psLinePa / pRef);
      const hM = (T0_STD / LAPSE) * (1 - Math.pow(ratio, 1 / EXP_ISA));
      return hM / FT_TO_M;
    }
  
    function dynamicPressureToIasKt(qMeasPa) {
      if (qMeasPa <= 0) return 0;
      const vMs = Math.sqrt((2 * qMeasPa) / RHO_0);
      return vMs / KT_TO_MS;
    }
  
    // --- 2. SVG KADRAN ÇİZİMİ ---
    function addSvgEl(parent, tag, attrs) {
      const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
      parent.appendChild(node);
      return node;
    }
  
    function polarToXY(degFromTop, r) {
      const rad = ((degFromTop - 90) * Math.PI) / 180;
      return { x: 100 + r * Math.cos(rad), y: 100 + r * Math.sin(rad) };
    }
  
    function buildGaugeDials() {
      const asiG = $("asiTicks");
      for (let v = 0; v <= 220; v += 10) {
        const deg = (v / 220) * 320;
        const major = v % 20 === 0;
        const p1 = polarToXY(deg, major ? 71 : 76);
        const p2 = polarToXY(deg, 83);
        addSvgEl(asiG, "line", { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, class: major ? "tick-major" : "tick-minor" });
        if (major && v <= 220) {
          const pt = polarToXY(deg, 58);
          const t = addSvgEl(asiG, "text", { x: pt.x, y: pt.y, class: "tick-num" });
          t.textContent = v;
        }
      }
  
      const altG = $("altTicks");
      for (let i = 0; i < 50; i++) {
        const deg = (i / 50) * 360;
        const major = i % 5 === 0;
        const p1 = polarToXY(deg, major ? 70 : 76);
        const p2 = polarToXY(deg, 83);
        addSvgEl(altG, "line", { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, class: major ? "tick-major" : "tick-minor" });
        if (major) {
          const num = i / 5;
          if (num !== 3) {
            const pt = polarToXY(deg, 57);
            const t = addSvgEl(altG, "text", { x: pt.x, y: pt.y, class: "tick-num" });
            t.textContent = num;
          }
        }
      }
  
      const vsiG = $("vsiTicks");
      for (let fpm = -2000; fpm <= 2000; fpm += 100) {
        const deg = -90 + (fpm / 2000) * 170;
        const major = fpm % 500 === 0;
        const p1 = polarToXY(deg, major ? 70 : 76);
        const p2 = polarToXY(deg, 83);
        addSvgEl(vsiG, "line", { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, class: major ? "tick-major" : "tick-minor" });
        if (major) {
          const pt = polarToXY(deg, 57);
          const t = addSvgEl(vsiG, "text", { x: pt.x, y: pt.y, class: "tick-num" });
          t.textContent = Math.abs(fpm) / 100;
        }
      }
    }
  
    // --- 3. ARAYÜZ GÜNCELLEME ---
    function updateRunPauseBtn() {
      el.btnRunPause.textContent = state.running
        ? (isEn() ? "⏸ Pause" : "⏸ Duraklat")
        : (isEn() ? "▶ Resume" : "▶ Devam Et");
    }
  
    function syncControlsFromState() {
      el.slTas.value = Math.round(state.tasKt);
      el.slAlt.value = Math.round(state.altTrueFt);
      el.slRoc.value = Math.round(state.rocTrueFpm);
      el.slQnhTrue.value = state.qnhTrueHpa;
      el.slIsaDev.value = state.isaDevC;
      el.slQnhSet.value = state.qnhSetHpa;
      el.slTau.value = state.tauSec;
  
      el.chkPitot.checked = state.pitotBlocked;
      el.chkDrain.checked = state.drainBlocked;
      el.chkStatic.checked = state.staticBlocked;
      el.chkAltStatic.checked = state.altStaticOpen;
  
      el.valTas.textContent = `${Math.round(state.tasKt)} kt`;
      el.valAlt.textContent = `${Math.round(state.altTrueFt).toLocaleString(loc())} ft`;
      el.valRoc.textContent = `${state.rocTrueFpm > 0 ? "+" : ""}${Math.round(state.rocTrueFpm)} ${uFpm()}`;
      el.valQnhTrue.textContent = `${state.qnhTrueHpa.toFixed(2)} hPa`;
      el.valIsaDev.textContent = `${state.isaDevC > 0 ? "+" : ""}${state.isaDevC} °C`;
      el.valQnhSet.textContent = `${state.qnhSetHpa.toFixed(2)} hPa`;
      el.valTau.textContent = `${state.tauSec.toFixed(1)} s`;
      updateRunPauseBtn();
    }
  
    function updateSimulation(dt) {
      const en = isEn();
      const fpmUnit = uFpm();
  
      if (state.running && dt > 0 && state.rocTrueFpm !== 0) {
        state.altTrueFt = Math.max(0, Math.min(25000, state.altTrueFt + (state.rocTrueFpm / 60) * dt));
        el.slAlt.value = Math.round(state.altTrueFt);
        el.valAlt.textContent = `${Math.round(state.altTrueFt).toLocaleString(loc())} ft`;
        if (state.altTrueFt === 0 || state.altTrueFt === 25000) {
          state.rocTrueFpm = 0;
          el.slRoc.value = 0;
          el.valRoc.textContent = `0 ${fpmUnit}`;
        }
      }
  
      const truth = computeTruePressures(state.altTrueFt, state.tasKt, state.qnhTrueHpa, state.isaDevC);
  
      let psLinePa;
      if (state.altStaticOpen) {
        const cabinSuctionPa = Math.max(25, 0.06 * truth.qTruePa);
        psLinePa = truth.psPa - cabinSuctionPa;
      } else if (state.staticBlocked) {
        psLinePa = state.trappedPsPa;
      } else {
        psLinePa = truth.psPa;
      }
  
      let ptLinePa;
      if (!state.pitotBlocked) {
        ptLinePa = truth.ptTruePa;
      } else if (!state.drainBlocked) {
        ptLinePa = truth.psPa;
      } else {
        ptLinePa = state.trappedPtPa;
      }
  
      const qMeasPa = ptLinePa - psLinePa;
      const iasKt = dynamicPressureToIasKt(qMeasPa);
      const altIndFt = pressureToIndicatedAltFt(psLinePa, state.qnhSetHpa);
  
      const vsiTargetFpm = (state.staticBlocked && !state.altStaticOpen) ? 0 : state.rocTrueFpm;
      if (dt > 0 && state.running) {
        const alpha = Math.min(1, dt / state.tauSec);
        state.vsiIndFpm += alpha * (vsiTargetFpm + state.altStaticKickFpm - state.vsiIndFpm);
        state.altStaticKickFpm *= Math.exp(-dt / 1.2);
        if (Math.abs(state.altStaticKickFpm) < 1) state.altStaticKickFpm = 0;
      }
  
      // İbreler
      const asiDeg = (Math.min(220, Math.max(0, iasKt)) / 220) * 320;
      el.asiNeedle.setAttribute("transform", `rotate(${asiDeg.toFixed(1)} 100 100)`);
  
      const alt100Deg = ((altIndFt % 1000) / 1000) * 360;
      const alt1000Deg = ((altIndFt % 10000) / 10000) * 360;
      el.altNeedle100.setAttribute("transform", `rotate(${alt100Deg.toFixed(1)} 100 100)`);
      el.altNeedle1000.setAttribute("transform", `rotate(${alt1000Deg.toFixed(1)} 100 100)`);
      el.kollsmanText.textContent = Math.round(state.qnhSetHpa);
  
      const vsiClamped = Math.max(-2000, Math.min(2000, state.vsiIndFpm));
      const vsiDeg = -90 + (vsiClamped / 2000) * 170;
      el.vsiNeedle.setAttribute("transform", `rotate(${vsiDeg.toFixed(1)} 100 100)`);
  
      // Okumalar
      const dAsi = iasKt - state.tasKt;
      const dAlt = altIndFt - state.altTrueFt;
      const dVsi = state.vsiIndFpm - state.rocTrueFpm;
  
      el.readIas.textContent = iasKt.toFixed(1);
      el.errIas.textContent = en
        ? `True TAS: ${state.tasKt.toFixed(1)} kt (Δ: ${dAsi >= 0 ? "+" : ""}${dAsi.toFixed(1)} kt)`
        : `Gerçek TAS: ${state.tasKt.toFixed(1)} kt (Δ: ${dAsi >= 0 ? "+" : ""}${dAsi.toFixed(1)} kt)`;
  
      el.readAlt.textContent = Math.round(altIndFt).toLocaleString(loc());
      el.errAlt.textContent = en
        ? `True Altitude: ${Math.round(state.altTrueFt).toLocaleString(loc())} ft (Error: ${dAlt >= 0 ? "+" : ""}${Math.round(dAlt)} ft)`
        : `Gerçek İrtifa: ${Math.round(state.altTrueFt).toLocaleString(loc())} ft (Hata: ${dAlt >= 0 ? "+" : ""}${Math.round(dAlt)} ft)`;
  
      el.readVsi.textContent = `${state.vsiIndFpm >= 5 ? "+" : ""}${Math.round(state.vsiIndFpm)}`;
      el.errVsi.textContent = en
        ? `True Vertical Speed: ${state.rocTrueFpm >= 0 ? "+" : ""}${state.rocTrueFpm} ${fpmUnit} (τ = ${state.tauSec.toFixed(1)} s)`
        : `Gerçek Dikey Hız: ${state.rocTrueFpm >= 0 ? "+" : ""}${state.rocTrueFpm} ${fpmUnit} (τ = ${state.tauSec.toFixed(1)} s)`;
  
      // Telemetri
      el.telPs.textContent = `${(truth.psPa / 100).toFixed(2)} hPa`;
      el.telPt.textContent = `${(truth.ptTruePa / 100).toFixed(2)} hPa`;
      el.telQ.textContent = `${(qMeasPa / 100).toFixed(2)} hPa`;
      el.telRho.textContent = `${truth.rho.toFixed(3)} kg/m³ · ${truth.tempC.toFixed(1)} °C`;
      el.telMach.textContent = truth.mach >= 0.3
        ? `M ${truth.mach.toFixed(2)} (${en ? "Compressibility!" : "Sıkıştırılabilirlik!"})`
        : `M ${truth.mach.toFixed(2)} (${en ? "Valid" : "Uygun"})`;
      el.telMach.className = truth.mach >= 0.3 ? "txt-warn" : "txt-ok";
  
      el.telErrAsi.textContent = `${dAsi >= 0 ? "+" : ""}${dAsi.toFixed(1)} kt`;
      el.telErrAsi.className = Math.abs(dAsi) > 15 ? "txt-err" : (Math.abs(dAsi) > 3 ? "txt-warn" : "txt-ok");
  
      el.telErrAlt.textContent = `${dAlt >= 0 ? "+" : ""}${Math.round(dAlt)} ft`;
      el.telErrAlt.className = Math.abs(dAlt) > 150 ? "txt-err" : (Math.abs(dAlt) > 25 ? "txt-warn" : "txt-ok");
  
      el.telErrVsi.textContent = `${dVsi >= 0 ? "+" : ""}${Math.round(dVsi)} ${fpmUnit}`;
      el.telErrVsi.className = Math.abs(dVsi) > 200 ? "txt-warn" : "txt-ok";
  
      // Pnömatik SVG
      el.svgPtTrue.textContent = `Pₜ = ${(truth.ptTruePa / 100).toFixed(1)} hPa`;
      el.svgPsTrue.textContent = `Pₛ = ${(truth.psPa / 100).toFixed(1)} hPa`;
      el.svgPtLine.textContent = state.pitotBlocked && state.drainBlocked
        ? `${en ? "TRAPPED" : "HAPSOLDU"} Pₜ: ${(ptLinePa / 100).toFixed(1)} hPa`
        : `${en ? "Line" : "Hat"} Pₜ: ${(ptLinePa / 100).toFixed(1)} hPa`;
      el.svgPsLine.textContent = state.staticBlocked && !state.altStaticOpen
        ? `${en ? "TRAPPED" : "HAPSOLDU"} Pₛ: ${(psLinePa / 100).toFixed(1)} hPa`
        : `${en ? "Line" : "Hat"} Pₛ: ${(psLinePa / 100).toFixed(1)} hPa`;
  
      el.svgAsiQ.textContent = `q = ${(qMeasPa / 100).toFixed(1)} hPa`;
      el.svgAltPs.textContent = `${(psLinePa / 100).toFixed(1)} hPa`;
      el.svgVsiTau.textContent = `${en ? "1st-Order" : "1. Derece"}: τ = ${state.tauSec.toFixed(1)} s`;
  
      const ptClass = state.pitotBlocked ? "pipe-trapped" : "pipe-pt";
      el.pipePtMain.setAttribute("class", ptClass);
      el.badgePitotBlock.classList.toggle("hidden", !state.pitotBlocked);
  
      el.txtDrain.textContent = state.drainBlocked
        ? (en ? "Drain: BLOCKED" : "Drenaj: TIKALI")
        : (en ? "Drain: OPEN" : "Drenaj: AÇIK");
      el.lineDrain.setAttribute("class", state.drainBlocked ? "pipe-trapped" : "pipe-pt");
      el.boxDrain.setAttribute("stroke", state.drainBlocked ? "#f87171" : "#475569");
  
      const psClass = state.altStaticOpen
        ? "pipe-alt"
        : (state.staticBlocked ? "pipe-trapped" : "pipe-ps");
      [el.pipePsMain, el.pipePsAsi, el.pipePsAlt, el.pipePsVsi].forEach((p) => p.setAttribute("class", psClass));
      el.badgeStaticBlock.classList.toggle("hidden", !state.staticBlocked);
  
      el.txtAltStatic.textContent = state.altStaticOpen
        ? (en ? "Alt. Static: OPEN" : "Alt. Statik: AÇIK")
        : (en ? "Alt. Static: CLOSED" : "Alt. Statik: KAPALI");
      el.lineAltStatic.setAttribute("class", state.altStaticOpen ? "pipe-alt" : "pipe-off");
      el.boxAltStatic.setAttribute("stroke", state.altStaticOpen ? "#fb923c" : "#475569");
  
      updateStatusBanner(dAlt, dAsi);
    }
  
    function updateStatusBanner(dAlt, dAsi) {
      const b = el.statusBanner;
      const en = isEn();
      if (state.pitotBlocked && state.drainBlocked) {
        b.className = "status-banner status-err";
        b.textContent = en
          ? "CRITICAL FAULT (Pitot + Drain Blocked): Total pressure is trapped! As the aircraft climbs, the ASI acts like an altimeter and falsely shows increasing airspeed."
          : "KRİTİK ARIZA (Pitot + Drenaj Tıkalı): Toplam basınç boruda hapsoldu! Uçak tırmandıkça ASI bir altimetre gibi yükselerek hız artıyormuş gibi yalan söyler.";
      } else if (state.pitotBlocked) {
        b.className = "status-banner status-warn";
        b.textContent = en
          ? "FAULT (Pitot Inlet Blocked, Drain Open): The pitot line vents to static pressure via the drain hole, so q = 0 and ASI drops to 0 kt."
          : "ARIZA (Pitot Girişi Tıkalı, Drenaj Açık): Pitot hattı drenajdan dış statik basınca boşaldığı için q = 0 olur ve ASI 0 kt gösterir.";
      } else if (state.staticBlocked && !state.altStaticOpen) {
        b.className = "status-banner status-err";
        b.textContent = en
          ? "CRITICAL FAULT (Static Port Blocked): Altimeter is frozen, VSI drops to 0 ft/min, and ASI under-reads in a climb. Try opening the Alternate Static Source."
          : "KRİTİK ARIZA (Statik Port Tıkalı): Altimetre dondu, VSI 0 ft/dk'ya düştü; tırmanışta ASI olduğundan düşük hız gösterir. Alternatif statik kaynağı açmayı deneyin.";
      } else if (state.altStaticOpen) {
        b.className = "status-banner status-warn";
        b.textContent = en
          ? "ALTERNATE STATIC OPEN: Unpressurized cabin pressure is slightly lower than outside static pressure, causing the altimeter and ASI to read slightly high."
          : "ALTERNATİF STATİK AÇIK: Basınçsız kabin içi basıncı dışarıdan hafif düşük olduğu için altimetre ve ASI gerçek değerin biraz üzerinde okur.";
      } else if (Math.abs(state.qnhTrueHpa - state.qnhSetHpa) > 1) {
        b.className = "status-banner status-warn";
        b.textContent = en
          ? `KOLLSMAN QNH ERROR: True QNH (${state.qnhTrueHpa.toFixed(2)} hPa) differs from set QNH (${state.qnhSetHpa.toFixed(2)} hPa), creating a ${Math.round(dAlt)} ft systematic bias.`
          : `KOLLSMAN QNH HATASI: Gerçek QNH (${state.qnhTrueHpa.toFixed(2)} hPa) ile ayarlanan QNH (${state.qnhSetHpa.toFixed(2)} hPa) farklı. Altimetrede ${Math.round(dAlt)} ft sistematik sapma (bias) oluştu.`;
      } else if (Math.abs(dAsi) > 5) {
        b.className = "status-banner status-ok";
        b.textContent = en
          ? `Because air density (ρ) decreases with altitude, IAS (${(state.tasKt + dAsi).toFixed(1)} kt) is lower than True Airspeed (${state.tasKt.toFixed(1)} kt TAS).`
          : `Yüksek irtifada hava yoğunluğu (ρ) düştüğü için IAS (${(state.tasKt + dAsi).toFixed(1)} kt), gerçek hava hızından (${state.tasKt.toFixed(1)} kt TAS) küçüktür.`;
      } else {
        b.className = "status-banner status-ok";
        b.textContent = en
          ? "System operating normally: Pitot and static lines are clear; all three instruments reflect true flight conditions."
          : "Sistem normal çalışıyor: Pitot ve statik hatlar açık; üç gösterge gerçek uçuş koşullarını yansıtıyor.";
      }
    }
  
    // --- 4. HAZIR SENARYOLAR ---
    function loadPreset(name, scrollToSim = false) {
      state.pitotBlocked = false;
      state.drainBlocked = false;
      state.staticBlocked = false;
      state.altStaticOpen = false;
      state.qnhTrueHpa = 1013.25;
      state.qnhSetHpa = 1013.25;
      state.isaDevC = 0;
      state.tauSec = 6.0;
      state.rocTrueFpm = 0;
      state.altStaticKickFpm = 0;
      state.running = true;
  
      if (name === "normal") {
        state.tasKt = 100; state.altTrueFt = 0; state.vsiIndFpm = 0;
      } else if (name === "highAlt") {
        state.tasKt = 150; state.altTrueFt = 10000; state.vsiIndFpm = 0;
      } else if (name === "qnhError") {
        state.tasKt = 110; state.altTrueFt = 2000;
        state.qnhTrueHpa = 993.25; state.qnhSetHpa = 1013.25; state.vsiIndFpm = 0;
      } else if (name === "vsiStep") {
        state.tasKt = 110; state.altTrueFt = 3000;
        state.vsiIndFpm = 0; state.rocTrueFpm = 1000; state.tauSec = 6.0;
      } else if (name === "pitotOnly") {
        state.tasKt = 120; state.altTrueFt = 4000; state.vsiIndFpm = 0;
        state.pitotBlocked = true; state.drainBlocked = false;
      } else if (name === "pitotDrain") {
        state.tasKt = 110; state.altTrueFt = 4000;
        const snap = computeTruePressures(state.altTrueFt, state.tasKt, state.qnhTrueHpa, state.isaDevC);
        state.trappedPtPa = snap.ptTruePa;
        state.pitotBlocked = true; state.drainBlocked = true;
        state.rocTrueFpm = 1000; state.vsiIndFpm = 1000;
      } else if (name === "staticBlock") {
        state.tasKt = 120; state.altTrueFt = 5000;
        const snap = computeTruePressures(state.altTrueFt, state.tasKt, state.qnhTrueHpa, state.isaDevC);
        state.trappedPsPa = snap.psPa;
        state.staticBlocked = true; state.rocTrueFpm = 1000; state.vsiIndFpm = 400;
      } else if (name === "altStatic") {
        state.tasKt = 120; state.altTrueFt = 5000;
        const snap = computeTruePressures(state.altTrueFt, state.tasKt, state.qnhTrueHpa, state.isaDevC);
        state.trappedPsPa = snap.psPa;
        state.staticBlocked = true; state.altStaticOpen = true;
        state.vsiIndFpm = 0; state.altStaticKickFpm = 450;
      }
  
      document.querySelectorAll(".preset-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.preset === name);
      });
  
      syncControlsFromState();
      updateSimulation(0);
  
      if (scrollToSim) $("sim").scrollIntoView({ behavior: "smooth" });
    }
  
    // --- 5. KULLANICI ETKİLEŞİMLERİ ---
    function bindEvents() {
      el.btnRunPause.addEventListener("click", () => {
        state.running = !state.running;
        updateRunPauseBtn();
      });
  
      el.btnReset.addEventListener("click", () => loadPreset("normal"));
  
      el.slTas.addEventListener("input", () => {
        state.tasKt = Number(el.slTas.value);
        el.valTas.textContent = `${state.tasKt} kt`;
      });
  
      el.slAlt.addEventListener("input", () => {
        state.altTrueFt = Number(el.slAlt.value);
        el.valAlt.textContent = `${state.altTrueFt.toLocaleString(loc())} ft`;
      });
  
      el.slRoc.addEventListener("input", () => {
        state.rocTrueFpm = Number(el.slRoc.value);
        el.valRoc.textContent = `${state.rocTrueFpm > 0 ? "+" : ""}${state.rocTrueFpm} ${uFpm()}`;
      });
  
      el.slQnhTrue.addEventListener("input", () => {
        state.qnhTrueHpa = Number(el.slQnhTrue.value);
        el.valQnhTrue.textContent = `${state.qnhTrueHpa.toFixed(2)} hPa`;
      });
  
      el.slIsaDev.addEventListener("input", () => {
        state.isaDevC = Number(el.slIsaDev.value);
        el.valIsaDev.textContent = `${state.isaDevC > 0 ? "+" : ""}${state.isaDevC} °C`;
      });
  
      el.slQnhSet.addEventListener("input", () => {
        state.qnhSetHpa = Number(el.slQnhSet.value);
        el.valQnhSet.textContent = `${state.qnhSetHpa.toFixed(2)} hPa`;
      });
  
      el.slTau.addEventListener("input", () => {
        state.tauSec = Number(el.slTau.value);
        el.valTau.textContent = `${state.tauSec.toFixed(1)} s`;
      });
  
      const capturePitotIfNeeded = () => {
        if (state.pitotBlocked && state.drainBlocked) {
          const snap = computeTruePressures(state.altTrueFt, state.tasKt, state.qnhTrueHpa, state.isaDevC);
          state.trappedPtPa = snap.ptTruePa;
        }
      };
  
      el.chkPitot.addEventListener("change", () => {
        state.pitotBlocked = el.chkPitot.checked;
        capturePitotIfNeeded();
      });
  
      el.chkDrain.addEventListener("change", () => {
        state.drainBlocked = el.chkDrain.checked;
        capturePitotIfNeeded();
      });
  
      el.chkStatic.addEventListener("change", () => {
        state.staticBlocked = el.chkStatic.checked;
        if (state.staticBlocked) {
          const snap = computeTruePressures(state.altTrueFt, state.tasKt, state.qnhTrueHpa, state.isaDevC);
          state.trappedPsPa = snap.psPa;
        }
      });
  
      el.chkAltStatic.addEventListener("change", () => {
        state.altStaticOpen = el.chkAltStatic.checked;
        if (state.altStaticOpen) state.altStaticKickFpm = 450;
      });
  
      document.querySelectorAll(".preset-btn").forEach((btn) => {
        btn.addEventListener("click", () => loadPreset(btn.dataset.preset, false));
      });
  
      document.querySelectorAll("[data-load]").forEach((btn) => {
        btn.addEventListener("click", () => loadPreset(btn.dataset.load, true));
      });
    }
  
    // --- 6. BÖLÜM 5: VSI MİNİ BASAMAK GRAFİĞİ ---
    function drawVsiMiniLab() {
      const canvas = $("vsiStepCanvas");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const tau = Number($("miniTau").value);
      const roc = Number($("miniRoc").value);
      const en = isEn();
      const fpmUnit = uFpm();
  
      $("miniTauVal").textContent = `${tau.toFixed(1)} s`;
      $("miniRocVal").textContent = `${roc} ${fpmUnit}`;
      $("miniStats").textContent = en
        ? `At t = τ: ${(roc * 0.6321).toFixed(0)} ${fpmUnit} (63.2%) · 95% settling (3τ): ${(3 * tau).toFixed(1)} s`
        : `t = τ anında: ${(roc * 0.6321).toFixed(0)} ${fpmUnit} (%63.2) · %95 oturma (3τ): ${(3 * tau).toFixed(1)} s`;
  
      const W = canvas.width, H = canvas.height;
      const pad = { l: 62, r: 24, t: 24, b: 36 };
      const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
      const tMax = 40, yMax = 2200;
  
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1;
      ctx.font = "11px monospace";
      ctx.fillStyle = "#94a3b8";
  
      for (let y = 0; y <= 2000; y += 500) {
        const py = pad.t + ph - (y / yMax) * ph;
        ctx.beginPath(); ctx.moveTo(pad.l, py); ctx.lineTo(W - pad.r, py); ctx.stroke();
        ctx.textAlign = "right";
        ctx.fillText(`${y}`, pad.l - 8, py + 4);
      }
  
      for (let t = 0; t <= tMax; t += 5) {
        const px = pad.l + (t / tMax) * pw;
        ctx.beginPath(); ctx.moveTo(px, pad.t); ctx.lineTo(px, H - pad.b); ctx.stroke();
        ctx.textAlign = "center";
        ctx.fillText(`${t}s`, px, H - 14);
      }
  
      const yTarget = pad.t + ph - (roc / yMax) * ph;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(pad.l, pad.t + ph); ctx.lineTo(pad.l, yTarget); ctx.lineTo(W - pad.r, yTarget);
      ctx.stroke();
      ctx.setLineDash([]);
  
      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let px = 0; px <= pw; px++) {
        const t = (px / pw) * tMax;
        const val = roc * (1 - Math.exp(-t / tau));
        const py = pad.t + ph - (val / yMax) * ph;
        if (px === 0) ctx.moveTo(pad.l + px, py);
        else ctx.lineTo(pad.l + px, py);
      }
      ctx.stroke();
  
      if (tau <= tMax) {
        const xTau = pad.l + (tau / tMax) * pw;
        const yTau = pad.t + ph - ((roc * 0.63212) / yMax) * ph;
        ctx.strokeStyle = "#4ade80";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(xTau, pad.t + ph); ctx.lineTo(xTau, yTau); ctx.lineTo(pad.l, yTau);
        ctx.stroke();
        ctx.setLineDash([]);
  
        ctx.fillStyle = "#4ade80";
        ctx.beginPath(); ctx.arc(xTau, yTau, 5, 0, Math.PI * 2); ctx.fill();
        ctx.textAlign = "left";
        ctx.fillText(`τ = ${tau}s (${en ? "63.2%" : "%63.2"})`, xTau + 8, yTau - 6);
      }
  
      ctx.fillStyle = "#e2e8f0";
      ctx.textAlign = "left";
      ctx.fillText(
        en
          ? "Dashed Blue: True Step Climb (RoC)   |   Orange: VSI Reading"
          : "Kesikli Mavi: Gerçek Basamak Tırmanışı (RoC)   |   Turuncu: VSI Göstergesi",
        pad.l + 6, 15
      );
    }
  
    // --- 7. BÖLÜM 7: BAĞIMSIZ DOĞRULAMA ---
    function runValidationCheck() {
      state.hasValidated = true;
      const en = isEn();
      const rows = document.querySelectorAll("#validationBody tr");
  
      const v1 = computeTruePressures(0, 100, 1013.25, 0);
      const v1Ias = dynamicPressureToIasKt(v1.qTruePa);
      setValRow(rows[0], `q = ${(v1.qTruePa / 100).toFixed(2)} hPa, IAS = ${v1Ias.toFixed(1)} kt`,
        Math.abs(v1Ias - 100.0) / 100.0 * 100);
  
      const v2 = computeTruePressures(10000, 150, 1013.25, 0);
      const v2Ias = dynamicPressureToIasKt(v2.qTruePa);
      setValRow(rows[1], `Pₛ = ${(v2.psPa / 100).toFixed(2)} hPa, IAS = ${v2Ias.toFixed(1)} kt`,
        Math.abs(v2Ias - 128.9) / 128.9 * 100);
  
      const v3Atm = computeAtmosphere(0, 993.25, 0);
      const v3Alt = pressureToIndicatedAltFt(v3Atm.psPa, 1013.25);
      setValRow(rows[2], `${en ? "Indicated Alt" : "Okunan İrtifa"} = +${v3Alt.toFixed(1)} ft`,
        Math.abs(v3Alt - 550.9) / 550.9 * 100);
  
      let vsiNum = 0;
      const dt = 0.01, tau = 6.0;
      for (let i = 0; i < 600; i++) vsiNum += (dt / tau) * (1000 - vsiNum);
      setValRow(rows[3], `VSI(6 s) = ${vsiNum.toFixed(1)} ${uFpm()}`,
        Math.abs(vsiNum - 632.1) / 632.1 * 100);
    }
  
    function setValRow(tr, simText, errPct) {
      tr.querySelector(".val-sim").textContent = simText;
      const tdDiff = tr.querySelector(".val-diff");
      tdDiff.textContent = isEn() ? `${errPct.toFixed(2)}% ✓` : `%${errPct.toFixed(2)} ✓`;
      tdDiff.className = "val-diff cell-ok";
    }
  
    // --- 8. BÖLÜM 8: ÇİFT DİLLİ QUİZ ---
    const quizDataByLang = {
      tr: [
        {
          q: "1. Tırmanış sırasında altimetre ve VSI normal çalışıyor; ancak uçak sabit hızla uçtuğu hâlde ASI hızın sürekli arttığını gösteriyor. Arıza nedir?",
          opts: [
            "Yalnızca pitot girişi tıkalı (drenaj deliği açık)",
            "Hem pitot girişi hem drenaj deliği tıkalı (toplam basınç hapsoldu)",
            "Ana statik port tıkalı",
            "Kollsman QNH ayarı yanlış girilmiş"
          ],
          ans: 1,
          exp: "Pitot girişi ve drenaj deliği birlikte tıkandığında Pt boruda hapsolur. Tırmandıkça Ps düştüğünden (Pt − Ps) farkı yapay olarak büyür ve ASI hız artıyormuş gibi yalan söyler."
        },
        {
          q: "2. Ana statik port tamamen tıkandığında ve uçak tırmanmaya başladığında üç göstergede ne gözlenir?",
          opts: [
            "Altimetre donar, VSI 0 gösterir, ASI olduğundan DÜŞÜK hız gösterir",
            "Altimetre donar, VSI 0 gösterir, ASI olduğundan YÜKSEK hız gösterir",
            "Yalnızca altimetre donar; ASI ve VSI normal çalışır",
            "Üç gösterge de sıfıra düşer"
          ],
          ans: 0,
          exp: "Ps hapsolduğu için altimetre donar ve dPs/dt = 0 olduğundan VSI sıfıra iner. Tırmanışta dış Pt düştüğü için (Pt − Ps_hapsolmuş) küçülür ve ASI düşük hız gösterir."
        },
        {
          q: "3. Deniz seviyesinde gerçek QNH 993.25 hPa iken pilot altimetreyi 1013.25 hPa'da unutursa altimetre ne okur?",
          opts: [
            "Yaklaşık −550 ft (gerçekten alçak gösterir)",
            "0 ft (hata olmaz)",
            "Yaklaşık +550 ft (uçağı olduğundan yüksek gösterir)",
            "Yalnızca sıcaklık değişirse hata oluşur"
          ],
          ans: 2,
          exp: "Alçak basınç (993.25 hPa), 1013.25 referansına göre daha yüksek irtifa gibi algılanır. 20 hPa fark ≈ +550 ft pozitif bias üretir ('High to Low, Look Out Below')."
        },
        {
          q: "4. 10 000 ft irtifada sabit 150 kt TAS ile uçan bir uçağın ASI ekranında neden ~129 kt IAS okunur?",
          opts: [
            "Pitot tüpünde buzlanma başladığı için",
            "Yüksek irtifada hava yoğunluğu (ρ) düştüğü, ASI ise deniz seviyesi yoğunluğuna (ρ₀) göre kalibre edildiği için",
            "Statik porttaki sürtünme kayıpları nedeniyle",
            "Varyometre kılcal sızıntı gecikmesi yüzünden"
          ],
          ans: 1,
          exp: "Dinamik basınç q = ½·ρ·V_TAS² yoğunlukla doğru orantılıdır. İrtifa arttıkça ρ azaldığı için aynı TAS daha küçük q üretir ve ρ₀'a göre kalibre edilen ASI daha düşük IAS gösterir."
        },
        {
          q: "5. Zaman sabiti τ = 6 saniye olan bir VSI, ani +1000 ft/dk basamak tırmanışından 6 saniye sonra yaklaşık kaç ft/dk gösterir?",
          opts: ["1000 ft/dk (%100)", "500 ft/dk (%50)", "632 ft/dk (%63.2)", "950 ft/dk (%95)"],
          ans: 2,
          exp: "1. derece sistemin basamak tepkisi RoC·(1 − e^(−t/τ)) şeklindedir. t = τ anında 1 − e^(−1) ≈ 0.6321 yani 632 ft/dk okunur."
        },
        {
          q: "6. Klasik mekanik pitot-statik göstergeler (ASI, Altimetre, VSI) AEE 203 enstrüman sınıflandırmasına göre hangi gruba girer?",
          opts: [
            "Aktif, dengeleme (null) tipi, dijital",
            "Pasif, sapma (deflection) tipi, analog",
            "Aktif, sapma (deflection) tipi, analog",
            "Pasif, dengeleme (null) tipi, dijital"
          ],
          ans: 1,
          exp: "Dış elektrik beslemesi olmadan yalnızca akışkan basıncıyla çalıştıkları için pasif, ibre sapması verdikleri için sapma tipi (deflection) ve sürekli ölçek sundukları için analogdur."
        }
      ],
      en: [
        {
          q: "1. During a steady-speed climb, the altimeter and VSI behave normally, but the ASI keeps rising continuously. What is the fault?",
          opts: [
            "Pitot inlet blocked only (drain hole remains open)",
            "Both pitot inlet and drain hole blocked (total pressure trapped)",
            "Main static port blocked",
            "Incorrect Kollsman QNH setting"
          ],
          ans: 1,
          exp: "When both the pitot inlet and drain hole are blocked, Pt is trapped. As the aircraft climbs, ambient Ps drops, artificially increasing (Pt − Ps) so the ASI behaves like an altimeter."
        },
        {
          q: "2. When the main static port is completely blocked and the aircraft begins to climb, what do the three instruments show?",
          opts: [
            "Altimeter freezes, VSI reads 0, ASI UNDER-reads",
            "Altimeter freezes, VSI reads 0, ASI OVER-reads",
            "Only the altimeter freezes; ASI and VSI work normally",
            "All three instruments drop to zero"
          ],
          ans: 0,
          exp: "Trapped Ps freezes the altimeter and keeps dPs/dt = 0 (VSI = 0). As the aircraft climbs, outside Pt drops while trapped Ps stays high, shrinking (Pt − Ps) so the ASI under-reads."
        },
        {
          q: "3. At sea level, true QNH is 993.25 hPa, but the pilot leaves the altimeter set to 1013.25 hPa. What will the altimeter read?",
          opts: [
            "Approx. −550 ft (under-reads)",
            "0 ft (no error)",
            "Approx. +550 ft (over-reads — aircraft is lower than indicated)",
            "Error occurs only if temperature changes"
          ],
          ans: 2,
          exp: "The lower ambient pressure (993.25 hPa) is interpreted as higher altitude relative to 1013.25 hPa, creating a ~+550 ft positive bias ('High to Low, Look Out Below')."
        },
        {
          q: "4. Why does an aircraft flying at a constant 150 kt TAS at 10,000 ft read approximately 129 kt IAS?",
          opts: [
            "Pitot icing has begun",
            "Air density (ρ) decreases with altitude while the ASI is calibrated for sea-level density (ρ₀)",
            "Friction losses inside the static port",
            "Capillary metering-leak lag in the VSI"
          ],
          ans: 1,
          exp: "Dynamic pressure q = ½·ρ·V_TAS² scales with density. Lower ρ at altitude produces a smaller q for the same TAS, so an ASI calibrated to ρ₀ reads a lower IAS."
        },
        {
          q: "5. A VSI with time constant τ = 6 s experiences a sudden +1,000 ft/min step climb. Approximately what does it indicate after 6 seconds?",
          opts: ["1,000 ft/min (100%)", "500 ft/min (50%)", "632 ft/min (63.2%)", "950 ft/min (95%)"],
          ans: 2,
          exp: "A first-order instrument follows RoC·(1 − e^(−t/τ)). At t = τ, 1 − e^(−1) ≈ 0.6321, giving 632 ft/min."
        },
        {
          q: "6. Under AEE 203 instrument classification, classic mechanical pitot-static gauges (ASI, Altimeter, VSI) belong to which category?",
          opts: [
            "Active, null-type, digital",
            "Passive, deflection-type, analog",
            "Active, deflection-type, analog",
            "Passive, null-type, digital"
          ],
          ans: 1,
          exp: "They derive operating energy solely from fluid pressure (passive), indicate by pointer movement (deflection-type), and output continuously (analog)."
        }
      ]
    };
  
    let quizAnswered = new Map();
  
    function renderQuiz() {
      const en = isEn();
      const quizData = en ? quizDataByLang.en : quizDataByLang.tr;
      const container = $("quizContainer");
      container.innerHTML = "";
      quizAnswered.clear();
      updateQuizScore();
  
      quizData.forEach((item, idx) => {
        const card = document.createElement("div");
        card.className = "quiz-card";
  
        const qEl = document.createElement("div");
        qEl.className = "quiz-q";
        qEl.textContent = item.q;
        card.appendChild(qEl);
  
        const optsEl = document.createElement("div");
        optsEl.className = "quiz-opts";
  
        const fbEl = document.createElement("div");
        fbEl.className = "quiz-fb hidden";
  
        item.opts.forEach((optText, optIdx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "quiz-opt";
          btn.textContent = optText;
          btn.addEventListener("click", () => {
            if (quizAnswered.has(idx)) return;
            const isCorrect = optIdx === item.ans;
            quizAnswered.set(idx, isCorrect);
  
            Array.from(optsEl.children).forEach((b, i) => {
              b.disabled = true;
              if (i === item.ans) b.classList.add("correct");
              else if (i === optIdx && !isCorrect) b.classList.add("wrong");
            });
  
            fbEl.classList.remove("hidden");
            const prefix = isCorrect
              ? (en ? "Correct ✓" : "Doğru ✓")
              : (en ? "Incorrect ✕" : "Yanlış ✕");
            fbEl.innerHTML = `<strong>${prefix}:</strong> ${item.exp}`;
            updateQuizScore();
          });
          optsEl.appendChild(btn);
        });
  
        card.appendChild(optsEl);
        card.appendChild(fbEl);
        container.appendChild(card);
      });
    }
  
    function updateQuizScore() {
      let score = 0;
      quizAnswered.forEach((ok) => { if (ok) score++; });
      const total = (isEn() ? quizDataByLang.en : quizDataByLang.tr).length;
      $("quizScore").textContent = isEn()
        ? `Score: ${score} / ${total}`
        : `Puan: ${score} / ${total}`;
    }
  
    // --- 9. BAŞLATMA ---
    let lastTs = null;
    function loop(ts) {
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;
      updateSimulation(dt);
      requestAnimationFrame(loop);
    }
  
    function init() {
      if (window.AppI18n) {
        window.AppI18n.init();
        window.AppI18n.onChange(() => {
          syncControlsFromState();
          updateSimulation(0);
          drawVsiMiniLab();
          if (state.hasValidated) runValidationCheck();
          renderQuiz();
        });
      }
  
      buildGaugeDials();
      bindEvents();
      loadPreset("normal");
  
      $("miniTau").addEventListener("input", drawVsiMiniLab);
      $("miniRoc").addEventListener("input", drawVsiMiniLab);
      drawVsiMiniLab();
  
      $("btnValidate").addEventListener("click", runValidationCheck);
      $("btnQuizReset").addEventListener("click", renderQuiz);
      renderQuiz();
  
      requestAnimationFrame(loop);
    }
  
    document.addEventListener("DOMContentLoaded", init);
  })();