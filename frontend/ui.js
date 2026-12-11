// UI-only helpers: language (text + translations), scan animation switch, swipe between features.
(() => {
  const KEY = "agriveda.lang";
  const $$ = (s) => [...document.querySelectorAll(s)];
  const L = ["en", "te", "hi"];
  const D = {
    finding: ["Finding your location…", "మీ స్థానాన్ని వెతుకుతోంది…", "आपका स्थान खोज रहे हैं…"],
    weather_wait: ["Checking weather…", "వాతావరణం చూస్తోంది…", "मौसम देख रहे हैं…"],
    rain: ["Rain", "వర్షం", "बारिश"],
    humidity: ["Humidity", "తేమ", "नमी"],
    wind: ["Wind km/h", "గాలి కిమీ/గం", "हवा किमी/घं"],
    plan_title: ["Today’s AI suggestions", "నేటి AI సూచనలు", "आज के AI सुझाव"],
    plan_loading: ["Loading today’s plan…", "నేటి ప్రణాళిక వస్తోంది…", "आज की योजना आ रही है…"],
    dots: ["…", "…", "…"],
    ask_title: ["Ask AgriVeda", "అగ్రివేదాను అడగండి", "एग्रीवेदा से पूछें"],
    ask_sub: ["Speak or type in your language", "మీ భాషలో మాట్లాడండి లేదా టైప్ చేయండి", "अपनी भाषा में बोलें या लिखें"],
    you_asked: ["You asked", "మీరు అడిగారు", "आपने पूछा"],
    ask_prompt: ["Ask anything about your crop", "మీ పంట గురించి ఏదైనా అడగండి", "अपनी फसल के बारे में कुछ भी पूछें"],
    ready: ["Ready", "సిద్ధం", "तैयार"],
    ask_hint: ["Speak or type in your chosen language.", "మీరు ఎంచుకున్న భాషలో మాట్లాడండి లేదా టైప్ చేయండి.", "अपनी चुनी हुई भाषा में बोलें या लिखें।"],
    tap_speak: ["Tap to speak", "మాట్లాడటానికి నొక్కండి", "बोलने के लिए दबाएँ"],
    tap_stop: ["Tap to stop", "ఆపడానికి నొక్కండి", "रोकने के लिए दबाएँ"],
    wait: ["Please wait", "దయచేసి వేచి ఉండండి", "कृपया प्रतीक्षा करें"],
    stop: ["Stop", "ఆపు", "रोकें"],
    type_ph: ["Or type your question", "లేదా మీ ప్రశ్నను టైప్ చేయండి", "या अपना प्रश्न लिखें"],
    listening: ["Listening…", "వింటున్నాను…", "सुन रहा हूँ…"],
    thinking: ["Thinking…", "ఆలోచిస్తోంది…", "सोच रहा हूँ…"],
    scan_title: ["Crop scan", "పంట స్కాన్", "फसल स्कैन"],
    scan_sub: ["Leaf, pest or damage", "ఆకు, పురుగు లేదా నష్టం", "पत्ता, कीट या नुकसान"],
    likely: ["Likely problem", "సంభావ్య సమస్య", "संभावित समस्या"],
    ready_scan: ["Ready to scan", "స్కాన్‌కు సిద్ధం", "स्कैन के लिए तैयार"],
    clear_photo: ["Use a clear photo in daylight", "పగటి వెలుగులో స్పష్టమైన ఫోటో తీయండి", "दिन की रोशनी में साफ़ फोटो लें"],
    tip1_t: ["Fill the frame", "ఫ్రేమ్ నిండేలా తీయండి", "फ्रेम भरकर फोटो लें"],
    tip1_s: ["One leaf or pest, in focus", "ఒక ఆకు లేదా పురుగు, స్పష్టంగా", "एक पत्ता या कीट, साफ़ फोकस में"],
    tip2_t: ["Use daylight", "పగటి వెలుగు వాడండి", "दिन की रोशनी में लें"],
    tip2_s: ["Avoid shadows and blur", "నీడలు, మసకను నివారించండి", "छाया और धुंधलापन से बचें"],
    take_photo: ["Take photo", "ఫోటో తీయండి", "फोटो लें"],
    scan_again: ["Scan again", "మళ్లీ స్కాన్ చేయండి", "फिर से स्कैन करें"],
    analyzing: ["Analyzing photo…", "ఫోటోను విశ్లేషిస్తోంది…", "फोटो का विश्लेषण हो रहा है…"],
    t_disease: ["Disease", "వ్యాధి", "रोग"],
    t_pest: ["Pest", "పురుగు", "कीट"],
    t_nutrient: ["Nutrient", "పోషక లోపం", "पोषक तत्व की कमी"],
    t_weed: ["Weed", "కలుపు", "खरपतवार"],
    t_healthy: ["Healthy", "ఆరోగ్యంగా ఉంది", "स्वस्थ"],
    conf_high: ["High confidence", "అధిక నమ్మకం", "उच्च विश्वास"],
    conf_medium: ["Medium confidence", "మధ్యస్థ నమ్మకం", "मध्यम विश्वास"],
    conf_low: ["Low confidence", "తక్కువ నమ్మకం", "कम विश्वास"],
    crops_title: ["Crops for you", "మీ కోసం పంటలు", "आपके लिए फसलें"],
    crops_sub: ["Black soil, Rabi season", "నల్ల నేల, రబీ సీజన్", "काली मिट्टी, रबी सीज़न"],
    best_match: ["Best match", "ఉత్తమ ఎంపిక", "सर्वश्रेष्ठ विकल्प"],
    black_gram: ["Black gram", "మినుములు", "उड़द"],
    short_dur: ["Short duration and needs little water", "తక్కువ కాలం, తక్కువ నీరు చాలు", "कम अवधि और कम पानी की ज़रूरत"],
    maize: ["Maize", "మొక్కజొన్న", "मक्का"],
    green_gram: ["Green gram", "పెసలు", "मूंग"],
    paddy: ["Paddy", "వరి", "धान"],
    water_need: ["Water need", "నీటి అవసరం", "पानी की ज़रूरत"],
    change_land: ["Change land details", "భూమి వివరాలు మార్చండి", "ज़मीन का विवरण बदलें"],
    tl_title: ["My tomato crop", "నా టమాటా పంట", "मेरी टमाटर की फसल"],
    tl_sub: ["Plot 1, sample data", "ప్లాట్ 1, నమూనా డేటా", "प्लॉट 1, नमूना डेटा"],
    days_since: ["days since planting", "నాటినప్పటి నుండి రోజులు", "रोपाई के बाद दिन"],
    today: ["Today", "నేడు", "आज"],
    check_soil: ["Check soil moisture", "నేల తేమ చూడండి", "मिट्टी की नमी जाँचें"],
    morning: ["Morning", "ఉదయం", "सुबह"],
    look_pests: ["Look for pests", "పురుగులను చూడండి", "कीटों की जाँच करें"],
    evening: ["Evening", "సాయంత్రం", "शाम"],
    flowering: ["Flowering stage", "పూత దశ", "फूल आने की अवस्था"],
    stages: ["Seedling, growth, flowering, fruiting, harvest", "మొలక, పెరుగుదల, పూత, కాయ, కోత", "अंकुर, वृद्धि, फूल, फल, कटाई"],
  };

  let lang = "en";
  try {
    lang = localStorage.getItem(KEY) || "en";
  } catch (e) {}
  if (!L.includes(lang)) lang = "en";

  const t = (k) => (D[k] || [k, k, k])[L.indexOf(lang)];

  function apply() {
    $$("[data-i18n]").forEach((el) => {
      if (!el.dataset.dyn) el.textContent = t(el.dataset.i18n);
    });
    $$("[data-i18n-ph]").forEach((el) => {
      el.placeholder = t(el.dataset.i18nPh);
    });
  }

  function paint() {
    document.documentElement.lang = lang;
    $$(".lang-chip").forEach((b) => {
      const on = b.dataset.lang === lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
    });
    apply();
  }

  function setLang(l) {
    if (!L.includes(l)) return;
    lang = l;
    try {
      localStorage.setItem(KEY, l);
    } catch (e) {}
    paint();
    document.dispatchEvent(new CustomEvent("langchange", { detail: l }));
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest(".lang-chip");
    if (b) setLang(b.dataset.lang);
  });

  // Swipe left/right between Home, My Crop, Scan, Ask (disabled while scanning).
  const order = ["Home", "My Crop", "Scan", "Ask"];
  const at = { Main: 0, Timeline: 1, Recommend: 1, Scan: 2, Ask: 3 };
  const app = document.getElementById("app");
  if (app) {
    let x0 = null;
    let y0 = 0;
    let t0 = 0;
    let pointerId = null;

    const isScanningNow = (cur) => {
      const scanEl = document.getElementById("Scan");
      return (cur && cur.classList.contains("scanning")) || (scanEl && scanEl.classList.contains("scanning"));
    };

    const startSwipe = (x, y, target, id = null) => {
      if (target && target.closest("input,textarea,select,[contenteditable]")) {
        x0 = null;
        return;
      }
      const cur = document.querySelector(".screen.on");
      if (!cur || isScanningNow(cur)) {
        x0 = null;
        return;
      }
      x0 = x;
      y0 = y;
      t0 = Date.now();
      pointerId = id;
    };

    const endSwipe = (x, y) => {
      if (x0 == null) return;
      const dx = x - x0;
      const dy = y - y0;
      const elapsed = Date.now() - t0;
      x0 = null;
      pointerId = null;
      if (elapsed > 1000 || Math.abs(dx) < 50 || Math.abs(dx) < 1.2 * Math.abs(dy)) return;
      const cur = document.querySelector(".screen.on");
      if (!cur || isScanningNow(cur)) return;
      const idx = at[cur.id];
      if (idx == null) return;
      const to = idx + (dx < 0 ? 1 : -1);
      if (to < 0 || to >= order.length) return;
      const btn = cur.querySelector('nav button[aria-label="' + order[to] + '"]');
      if (btn) btn.click();
    };

    const cancelSwipe = () => {
      x0 = null;
      pointerId = null;
    };

    if ("onpointerdown" in window) {
      app.addEventListener("pointerdown", (e) => {
        if (e.isPrimary === false || (e.pointerType === "mouse" && e.button !== 0)) return;
        startSwipe(e.clientX, e.clientY, e.target, e.pointerId);
      });
      app.addEventListener("pointerup", (e) => {
        if (pointerId != null && e.pointerId !== pointerId) return;
        endSwipe(e.clientX, e.clientY);
      });
      app.addEventListener("pointercancel", cancelSwipe);
    } else {
      app.addEventListener(
        "touchstart",
        (e) => {
          if (e.touches.length !== 1) return cancelSwipe();
          const pt = e.touches[0];
          startSwipe(pt.clientX, pt.clientY, e.target);
        },
        { passive: true }
      );
      app.addEventListener(
        "touchend",
        (e) => {
          const pt = e.changedTouches && e.changedTouches[0];
          if (pt) endSwipe(pt.clientX, pt.clientY);
        },
        { passive: true }
      );
      app.addEventListener("touchcancel", cancelSwipe);
    }
  }

  window.AgriUI = {
    getLang: () => lang,
    setLang,
    t,
    apply,
    // Real data: AgriUI.set(el, text) marks it so a language change never overwrites it.
    set: (el, text) => {
      if (!el) return;
      el.dataset.dyn = "1";
      el.textContent = text;
    },
    // Back to the translated default: AgriUI.reset(el)
    reset: (el) => {
      if (!el) return;
      delete el.dataset.dyn;
      apply();
    },
    scan: (on) => {
      const scanEl = document.getElementById("Scan");
      if (scanEl) scanEl.classList.toggle("scanning", !!on);
    },
  };

  paint();
})();
