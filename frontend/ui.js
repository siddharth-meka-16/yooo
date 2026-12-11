// UI-only helpers: translations, swipe navigation, scan state, and interactive sheets/rows.
(() => {
  const KEY = "agriveda.lang";
  const LAND_KEY = "agriveda.land";
  const TASK_KEY = "agriveda.tasks";
  const $$ = (s) => [...document.querySelectorAll(s)];
  const L = ["en", "te", "hi"];
  const D = {
    brand_title: ["AgriVeda", "అగ్రివేదా", "एग्रीवेदा"],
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
    alerts_title: ["Field alerts", "పొలం అలర్ట్స్", "खेत अलर्ट"],
    land_title: ["Land details", "భూమి వివరాలు", "ज़मीन का विवरण"],
    soil_label: ["Soil type", "నేల రకం", "मिट्टी का प्रकार"],
    season_label: ["Season", "సీజన్", "मौसम / सीज़न"],
  };

  let lang = "en";
  try {
    lang = localStorage.getItem(KEY) || "en";
  } catch (e) {}
  if (!L.includes(lang)) lang = "en";

  const idx = () => L.indexOf(lang);
  const t = (k) => (D[k] || [k, k, k])[idx()];

  function setBrandTitle(el, fullText) {
    const token = /(Veda|వేదా|वेदा)/;
    const parts = fullText.split(token);
    if (parts.length < 2) {
      el.textContent = fullText;
      return;
    }
    el.textContent = "";
    parts.forEach((part) => {
      if (!part) return;
      if (token.test(part)) {
        const span = document.createElement("span");
        span.className = "brand-veda";
        span.textContent = part;
        el.appendChild(span);
      } else {
        el.appendChild(document.createTextNode(part));
      }
    });
  }

  function apply() {
    $$("[data-i18n]").forEach((el) => {
      if (el.dataset.dyn) return;
      const val = t(el.dataset.i18n);
      if (el.dataset.i18n === "ask_title" || el.dataset.i18n === "brand_title") {
        setBrandTitle(el, val);
      } else {
        el.textContent = val;
      }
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

  // Swipe left/right between Home, My Crop, Scan, Ask (disabled while scanning or sheet open).
  const order = ["Home", "My Crop", "Scan", "Ask"];
  const at = { Main: 0, Timeline: 1, Recommend: 1, Scan: 2, Ask: 3 };
  const app = document.getElementById("app");
  let lastSwipeAt = 0;
  if (app) {
    let x0 = null;
    let y0 = 0;
    let t0 = 0;
    let pointerId = null;

    const isSwipeBlocked = (cur) => {
      const scanEl = document.getElementById("Scan");
      const openSheet = document.querySelector(".sheet-backdrop.open");
      return (
        Boolean(openSheet) ||
        (cur && cur.classList.contains("scanning")) ||
        (scanEl && scanEl.classList.contains("scanning"))
      );
    };

    const startSwipe = (x, y, target, id = null) => {
      if (target && target.closest("input,textarea,select,[contenteditable]")) {
        x0 = null;
        return;
      }
      const cur = document.querySelector(".screen.on");
      if (!cur || isSwipeBlocked(cur)) {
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
      if (!cur || isSwipeBlocked(cur)) return;
      const curIdx = at[cur.id];
      if (curIdx == null) return;
      const to = curIdx + (dx < 0 ? 1 : -1);
      if (to < 0 || to >= order.length) return;
      const btn = cur.querySelector('nav button[aria-label="' + order[to] + '"]');
      if (btn) {
        lastSwipeAt = Date.now();
        btn.click();
      }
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
    set: (el, text) => {
      if (!el) return;
      el.dataset.dyn = "1";
      el.textContent = text;
    },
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

  // Shared bottom sheet inside #app for Notifications and Land Details
  let sheetMode = null;
  let backdrop = null;
  let sheetBody = null;
  let sheetTitle = null;

  function ensureSheet() {
    if (backdrop || !app) return;
    backdrop = document.createElement("div");
    backdrop.className = "sheet-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.innerHTML =
      '<div class="glass-sheet"><div class="sheet-head"><div class="sheet-title"></div><button type="button" class="sheet-close" aria-label="Close">×</button></div><div class="sheet-body"></div></div>';
    app.appendChild(backdrop);
    sheetTitle = backdrop.querySelector(".sheet-title");
    sheetBody = backdrop.querySelector(".sheet-body");

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop || e.target.closest(".sheet-close")) {
        closeSheet();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop.classList.contains("open")) closeSheet();
    });
  }

  function closeSheet() {
    if (!backdrop) return;
    backdrop.classList.remove("open");
    sheetMode = null;
  }

  function openSheet(mode, titleText, renderBody) {
    ensureSheet();
    if (!backdrop) return;
    sheetMode = mode;
    sheetTitle.textContent = titleText;
    sheetBody.innerHTML = "";
    renderBody(sheetBody);
    backdrop.classList.add("open");
  }

  // 1. Notifications Bell Drawer
  const ALERTS = {
    en: [
      ["Morning spray window", "Calm wind before 9 AM is best for foliar care."],
      ["Check soil moisture", "Probe 2 inches near tomato roots before watering."],
      ["Scan lower leaves", "Watch undersides for yellow spots or whitefly."],
    ],
    te: [
      ["ఉదయం పిచికారీ సమయం", "ఉదయం 9 లోపు తక్కువ గాలిలో పిచికారీ చేయడం మంచిది."],
      ["నేల తేమ చూడండి", "నీరు పెట్టే ముందు టమాటా మొదలు వద్ద 2 అంగుళాల లోతు చూసుకోండి."],
      ["దిగువ ఆకులు చూడండి", "ఆకుల కింద పసుపు మచ్చలు లేదా తెల్లదోమ ఉన్నాయేమో గమనించండి."],
    ],
    hi: [
      ["सुबह छिड़काव का समय", "सुबह 9 बजे से पहले हल्की हवा में छिड़काव बेहतर रहता है।"],
      ["मिट्टी की नमी जाँचें", "सिंचाई से पहले टमाटर की जड़ के पास 2 इंच मिट्टी देखें।"],
      ["निचली पत्तियाँ देखें", "पत्तों के नीचे पीले धब्बे या सफेद मक्खी की जाँच करें।"],
    ],
  };

  const bellBtns = $$('button[aria-label="Notifications"]');
  bellBtns.forEach((btn) => btn.classList.add("has-unread"));

  function renderAlertsBody(bodyEl) {
    const list = ALERTS[lang] || ALERTS.en;
    list.forEach(([title, sub]) => {
      const card = document.createElement("div");
      card.className = "sheet-alert";
      const tDiv = document.createElement("div");
      tDiv.className = "sheet-alert-t";
      tDiv.textContent = title;
      const sDiv = document.createElement("div");
      sDiv.className = "sheet-alert-s";
      sDiv.textContent = sub;
      card.append(tDiv, sDiv);
      bodyEl.appendChild(card);
    });
  }

  bellBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      bellBtns.forEach((b) => b.classList.remove("has-unread"));
      openSheet("alerts", t("alerts_title"), renderAlertsBody);
    });
  });

  // 2. Interactive Land Details Picker (#Recommend)
  const SOILS = [
    { id: "black", label: ["Black soil", "నల్ల నేల", "काली मिट्टी"] },
    { id: "red", label: ["Red soil", "ఎర్ర నేల", "लाल मिट्टी"] },
    { id: "loamy", label: ["Loamy soil", "ఒండ్రు నేల", "दोमट मिट्टी"] },
  ];
  const SEASONS = [
    { id: "rabi", label: ["Rabi season", "రబీ సీజన్", "रबी सीज़न"] },
    { id: "kharif", label: ["Kharif season", "ఖరీఫ్ సీజన్", "खरीफ सीज़न"] },
    { id: "zaid", label: ["Zaid / Summer", "యాసంగి / వేసవి", "जायद / गर्मी"] },
  ];
  const CROP_SETS = {
    "black:rabi": {
      isDefault: true,
      best: ["Black gram", "మినుములు", "उड़द"],
      reason: ["Short duration and needs little water", "తక్కువ కాలం, తక్కువ నీరు చాలు", "कम अवधि और कम पानी की ज़रूरत"],
      list: [
        { name: ["Maize", "మొక్కజొన్న", "मक्का"], water: 2 },
        { name: ["Green gram", "పెసలు", "मूंग"], water: 1 },
        { name: ["Paddy", "వరి", "धान"], water: 3 },
      ],
    },
    "black:kharif": {
      best: ["Cotton", "పత్తి", "कपास"],
      reason: ["Thrives in deep moisture-holding black soil", "తేమను నిలిపే నల్ల నేలలో బాగా పెరుగుతుంది", "नमी रखने वाली काली मिट्टी में अच्छी बढ़त"],
      list: [
        { name: ["Soybean", "సోయాబీన్", "सोयाबीन"], water: 2 },
        { name: ["Red gram", "కందులు", "अरहर"], water: 1 },
        { name: ["Paddy", "వరి", "धान"], water: 3 },
      ],
    },
    "black:zaid": {
      best: ["Sesame", "నువ్వులు", "तिल"],
      reason: ["Heat tolerant with low irrigation need", "ఎండను తట్టుకుని తక్కువ నీటితో పండుతుంది", "गर्मी सहनशील और कम पानी की ज़रूरत"],
      list: [
        { name: ["Green gram", "పెసలు", "मूंग"], water: 1 },
        { name: ["Sorghum", "జొన్న", "ज्वार"], water: 2 },
        { name: ["Watermelon", "పుచ్చకాయ", "तरबूज़"], water: 3 },
      ],
    },
    "red:rabi": {
      best: ["Bengal gram", "శనగలు", "चना"],
      reason: ["Well suited for drained red soils", "నీరు నిలవని ఎర్ర నేలకు అనువైనది", "अच्छी जल निकासी वाली लाल मिट्टी के लिए उपयुक्त"],
      list: [
        { name: ["Groundnut", "వేరుశనగ", "मूंगफली"], water: 2 },
        { name: ["Millet", "సజ్జలు / రాగులు", "बाजरा"], water: 1 },
        { name: ["Maize", "మొక్కజొన్న", "मक्का"], water: 3 },
      ],
    },
    "red:kharif": {
      best: ["Groundnut", "వేరుశనగ", "मूंगफली"],
      reason: ["Loose red soil supports healthy pod growth", "వదులైన ఎర్ర నేలలో కాయలు బాగా ఊరుతాయి", "भुरभुरी लाल मिट्टी में फलियाँ अच्छी बनती हैं"],
      list: [
        { name: ["Red gram", "కందులు", "अरहर"], water: 1 },
        { name: ["Castor", "ఆముదం", "अरंडी"], water: 2 },
        { name: ["Cotton", "పత్తి", "कपास"], water: 3 },
      ],
    },
    "red:zaid": {
      best: ["Cowpea", "అలసందలు", "लोबिया"],
      reason: ["Quick summer pulse with light irrigation", "తక్కువ నీటితో వేసవిలో త్వరగా పండే పంట", "गर्मी में कम सिंचाई में जल्दी तैयार दलहन"],
      list: [
        { name: ["Groundnut", "వేరుశనగ", "मूंगफली"], water: 2 },
        { name: ["Pearl millet", "సజ్జలు", "बाजरा"], water: 1 },
        { name: ["Muskmelon", "కర్బూజా", "खरबूजा"], water: 3 },
      ],
    },
    "loamy:rabi": {
      best: ["Wheat", "గోధుమ", "गेहूँ"],
      reason: ["Balanced drainage and nutrients in loam", "ఒండ్రు నేలలో పోషకాలు, నీటి సమతుల్యత ఉంటుంది", "दोमट मिट्टी में पोषण और नमी का संतुलन"],
      list: [
        { name: ["Mustard", "ఆవాలు", "सरसों"], water: 1 },
        { name: ["Tomato", "టమాటా", "टमाटर"], water: 2 },
        { name: ["Sugarcane", "చెరకు", "गन्ना"], water: 3 },
      ],
    },
    "loamy:kharif": {
      best: ["Maize", "మొక్కజొన్న", "मक्का"],
      reason: ["High yield in fertile well-drained loam", "సారవంతమైన ఒండ్రు నేలలో అధిక దిగుబడి", "उपजाऊ दोमट मिट्टी में बेहतर उपज"],
      list: [
        { name: ["Green gram", "పెసలు", "मूंग"], water: 1 },
        { name: ["Chilli", "మిరప", "मिर्च"], water: 2 },
        { name: ["Paddy", "వరి", "धान"], water: 3 },
      ],
    },
    "loamy:zaid": {
      best: ["Green gram", "పెసలు", "मूंग"],
      reason: ["Harvests fast before monsoon rains", "వర్షాకాలానికి ముందే త్వరగా కోతకు వస్తుంది", "मानसून से पहले जल्दी कटने वाली फसल"],
      list: [
        { name: ["Sesame", "నువ్వులు", "तिल"], water: 1 },
        { name: ["Okra", "బెండ", "भिंडी"], water: 2 },
        { name: ["Watermelon", "పుచ్చకాయ", "तरबूज़"], water: 3 },
      ],
    },
  };

  let landState = { soil: "black", season: "rabi" };
  try {
    const savedLand = JSON.parse(localStorage.getItem(LAND_KEY) || "null");
    if (savedLand && CROP_SETS[`${savedLand.soil}:${savedLand.season}`]) {
      landState = savedLand;
    }
  } catch (e) {}

  const recEl = document.getElementById("Recommend");
  const applyRecommendState = () => {
    if (!recEl) return;
    const subEl = recEl.querySelector('[data-i18n="crops_sub"]');
    const bestNameEl = recEl.querySelector('[data-i18n="black_gram"]');
    const bestSubEl = recEl.querySelector('[data-i18n="short_dur"]');
    const cropRows = [...recEl.querySelectorAll(".col > div:nth-of-type(4), .col > div:nth-of-type(5), .col > div:nth-of-type(6)")];
    const preset = CROP_SETS[`${landState.soil}:${landState.season}`] || CROP_SETS["black:rabi"];
    const i = idx();

    const soilObj = SOILS.find((s) => s.id === landState.soil) || SOILS[0];
    const seasonObj = SEASONS.find((s) => s.id === landState.season) || SEASONS[0];

    if (preset.isDefault) {
      window.AgriUI.reset(subEl);
      window.AgriUI.reset(bestNameEl);
      window.AgriUI.reset(bestSubEl);
    } else {
      window.AgriUI.set(subEl, `${soilObj.label[i]}, ${seasonObj.label[i]}`);
      window.AgriUI.set(bestNameEl, preset.best[i]);
      window.AgriUI.set(bestSubEl, preset.reason[i]);
    }

    cropRows.forEach((card, rowIdx) => {
      const item = preset.list[rowIdx];
      if (!item) return;
      const titleEl = card.querySelector("[data-i18n]:not([data-i18n='water_need'])");
      const iconSvg = card.querySelector("svg");
      const bars = [...card.querySelectorAll("div[style*='gap:4px'] > div")];
      const activeColor = item.water >= 3 ? "#FFB08A" : "#DFF63B";
      if (titleEl) {
        if (preset.isDefault) window.AgriUI.reset(titleEl);
        else window.AgriUI.set(titleEl, item.name[i]);
      }
      if (iconSvg) iconSvg.setAttribute("stroke", activeColor);
      bars.forEach((bar, bIdx) => {
        bar.style.background = bIdx < item.water ? activeColor : "rgba(255,255,255,.2)";
      });
    });
  };

  function renderLandBody(bodyEl) {
    const i = idx();
    const soilLbl = document.createElement("div");
    soilLbl.className = "sheet-label";
    soilLbl.textContent = t("soil_label");
    const soilChips = document.createElement("div");
    soilChips.className = "sheet-chips";
    SOILS.forEach((s) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sheet-chip" + (landState.soil === s.id ? " on" : "");
      b.textContent = s.label[i];
      b.addEventListener("click", () => {
        landState = { ...landState, soil: s.id };
        try {
          localStorage.setItem(LAND_KEY, JSON.stringify(landState));
        } catch (e) {}
        applyRecommendState();
        openSheet("land", t("land_title"), renderLandBody);
      });
      soilChips.appendChild(b);
    });

    const seasonLbl = document.createElement("div");
    seasonLbl.className = "sheet-label";
    seasonLbl.textContent = t("season_label");
    const seasonChips = document.createElement("div");
    seasonChips.className = "sheet-chips";
    SEASONS.forEach((s) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sheet-chip" + (landState.season === s.id ? " on" : "");
      b.textContent = s.label[i];
      b.addEventListener("click", () => {
        landState = { ...landState, season: s.id };
        try {
          localStorage.setItem(LAND_KEY, JSON.stringify(landState));
        } catch (e) {}
        applyRecommendState();
        openSheet("land", t("land_title"), renderLandBody);
      });
      seasonChips.appendChild(b);
    });

    bodyEl.append(soilLbl, soilChips, seasonLbl, seasonChips);
  }

  const changeLandBtn = recEl ? recEl.querySelector('[data-i18n="change_land"]') : null;
  if (changeLandBtn) {
    changeLandBtn.addEventListener("click", () => {
      openSheet("land", t("land_title"), renderLandBody);
    });
  }
  applyRecommendState();

  // 3. Interactive Timeline Tasks (#Timeline Today checklist)
  const tlEl = document.getElementById("Timeline");
  if (tlEl) {
    const taskRows = [...tlEl.querySelectorAll(".col > div:nth-of-type(4) > div:nth-of-type(n+2)")];
    const progressRing = tlEl.querySelector(".col > div:nth-of-type(3) > div");
    let taskDone = {};
    try {
      taskDone = JSON.parse(localStorage.getItem(TASK_KEY) || "{}") || {};
    } catch (e) {}

    const syncRingProgress = () => {
      if (!progressRing) return;
      const doneCount = Object.values(taskDone).filter(Boolean).length;
      const pct = Math.min(100, 42 + doneCount * 6);
      progressRing.style.background = `conic-gradient(#DFF63B 0 ${pct}%,rgba(255,255,255,.18) 0)`;
    };

    taskRows.forEach((row, rIdx) => {
      row.classList.add("tap-row");
      row.setAttribute("role", "button");
      row.setAttribute("tabindex", "0");
      const iconCircle = row.children[0];
      if (iconCircle) iconCircle.classList.add("task-icon");
      const textWrap = row.children[1];
      if (textWrap && textWrap.children[0]) textWrap.children[0].classList.add("task-title");
      const oldChevron = row.lastElementChild;
      if (oldChevron && oldChevron.tagName.toLowerCase() === "svg") {
        const chk = document.createElement("span");
        chk.className = "task-check";
        chk.setAttribute("aria-hidden", "true");
        chk.innerHTML =
          '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="#0B2214" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-6"/></svg>';
        oldChevron.replaceWith(chk);
      }

      const key = `t${rIdx}`;
      const applyTaskVisual = () => {
        const done = Boolean(taskDone[key]);
        row.classList.toggle("task-done", done);
        row.setAttribute("aria-pressed", done ? "true" : "false");
      };
      const toggle = () => {
        if (Date.now() - lastSwipeAt < 300) return;
        taskDone[key] = !taskDone[key];
        try {
          localStorage.setItem(TASK_KEY, JSON.stringify(taskDone));
        } catch (e) {}
        applyTaskVisual();
        syncRingProgress();
      };
      row.addEventListener("click", toggle);
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
      applyTaskVisual();
    });
    syncRingProgress();
  }

  // 4. Interactive Home Suggestions & Scan Steps -> Open #Ask
  const askInput = document.getElementById("q");
  const goToAskWithPrompt = (promptText) => {
    if (typeof window.AgriShow === "function") window.AgriShow("Ask", 1);
    else {
      const btn = document.querySelector('#Main nav button[aria-label="Ask"]');
      if (btn) btn.click();
    }
    if (askInput && promptText) {
      askInput.value = promptText.slice(0, 200);
      setTimeout(() => askInput.focus(), 120);
    }
  };

  [1, 2, 3].forEach((n) => {
    const titleEl = document.getElementById(`plan-${n}-title`);
    const rowEl = titleEl && titleEl.parentElement ? titleEl.parentElement.parentElement : null;
    if (!rowEl) return;
    rowEl.classList.add("tap-row");
    rowEl.setAttribute("role", "button");
    rowEl.setAttribute("tabindex", "0");
    const handlePlanTap = () => {
      if (Date.now() - lastSwipeAt < 300) return;
      const text = (titleEl.textContent || "").trim();
      if (!text || text === "…" || text === t("plan_loading")) return;
      const isLeafScan =
        n === 2 ||
        /(leaf|leaves|spot|pest|scan|inspect|ఆకు|మచ్చ|పురుగు|పత్త|पत्त|धब्ब|कीट)/i.test(text);
      if (isLeafScan) {
        if (typeof window.AgriShow === "function") window.AgriShow("Scan", 1);
        else {
          const btn = document.querySelector('#Main nav button[aria-label="Scan"]');
          if (btn) btn.click();
        }
        return;
      }
      goToAskWithPrompt(text);
    };
    rowEl.addEventListener("click", handlePlanTap);
    rowEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handlePlanTap();
      }
    });
  });

  ["scan-step-1", "scan-step-2"].forEach((id) => {
    const stepEl = document.getElementById(id);
    if (!stepEl) return;
    stepEl.classList.add("tap-row");
    stepEl.setAttribute("role", "button");
    stepEl.setAttribute("tabindex", "0");
    const handleStepTap = () => {
      if (Date.now() - lastSwipeAt < 300) return;
      const scanEl = document.getElementById("Scan");
      if (scanEl && scanEl.classList.contains("scanning")) return;
      const problemEl = document.getElementById("scan-problem");
      const cropEl = document.getElementById("scan-crop");
      const problemText = problemEl ? problemEl.textContent.trim() : "";
      if (!problemText || problemText === t("ready_scan") || problemText === t("analyzing")) {
        const scanBtn = document.getElementById("scan-btn");
        if (scanBtn) scanBtn.click();
        return;
      }
      const stepTitle = stepEl.querySelector(".row-title")?.textContent.trim() || "";
      const cropText = cropEl ? cropEl.textContent.trim() : "";
      goToAskWithPrompt(`${cropText}: ${problemText}. ${stepTitle}`.trim());
    };
    stepEl.addEventListener("click", handleStepTap);
    stepEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleStepTap();
      }
    });
  });

  // Keep dynamic sheets & Recommend synced when language changes
  document.addEventListener("langchange", () => {
    applyRecommendState();
    if (backdrop && backdrop.classList.contains("open")) {
      if (sheetMode === "alerts") openSheet("alerts", t("alerts_title"), renderAlertsBody);
      else if (sheetMode === "land") openSheet("land", t("land_title"), renderLandBody);
    }
  });
})();
