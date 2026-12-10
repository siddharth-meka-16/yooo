(() => {
  const REQUEST_TIMEOUT_MS = 15000;
  const MAX_CHAT_CHARS = 200;
  const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
  const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
  const CONFIDENCE_BAR_WIDTH = {
    high: "85%",
    medium: "55%",
    low: "25%",
  };

  const UI_STRINGS = {
    en: {
      thinkingHeadline: "Thinking...",
      thinkingAnswer: "Checking practical advice for your crop.",
      emptyQuestion: "Please type a question first.",
      tooLongQuestion: "Please keep your question under 200 characters.",
      networkError: "Unable to connect right now. Please try again.",
      timeoutError: "Request timed out. Please try again.",
      voiceSoonTitle: "Voice coming soon",
      voiceSoonDetail: "Please type your question below for now.",
      invalidImage: "Please pick a JPEG, PNG, or WebP photo.",
      imageTooLarge: "Photo must be 5 MB or smaller.",
    },
    te: {
      thinkingHeadline: "ఆలోచిస్తోంది...",
      thinkingAnswer: "మీ పంటకు తగిన సలహాను సిద్ధం చేస్తోంది.",
      emptyQuestion: "దయచేసి ముందుగా ప్రశ్నను టైప్ చేయండి.",
      tooLongQuestion: "దయచేసి ప్రశ్నను 200 అక్షరాలలోపు ఉంచండి.",
      networkError: "ప్రస్తుతం కనెక్ట్ కాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.",
      timeoutError: "సమయం ముగిసింది. దయచేసి మళ్లీ ప్రయత్నించండి.",
      voiceSoonTitle: "వాయిస్ త్వరలో",
      voiceSoonDetail: "ప్రస్తుతం మీ ప్రశ్నను క్రింద టైప్ చేయండి.",
      invalidImage: "దయచేసి JPEG, PNG లేదా WebP ఫోటోను ఎంచుకోండి.",
      imageTooLarge: "ఫోటో 5 MB కంటే తక్కువగా ఉండాలి.",
    },
    hi: {
      thinkingHeadline: "सोच रहे हैं...",
      thinkingAnswer: "आपकी फसल के लिए उपयोगी सलाह तैयार की जा रही है।",
      emptyQuestion: "कृपया पहले अपना प्रश्न लिखें।",
      tooLongQuestion: "कृपया प्रश्न 200 अक्षरों से कम रखें।",
      networkError: "अभी कनेक्ट नहीं हो सका। कृपया फिर प्रयास करें।",
      timeoutError: "अनुरोध में बहुत समय लगा। कृपया फिर प्रयास करें।",
      voiceSoonTitle: "आवाज़ सुविधा जल्द",
      voiceSoonDetail: "अभी के लिए कृपया अपना प्रश्न नीचे लिखें।",
      invalidImage: "कृपया JPEG, PNG या WebP फ़ोटो चुनें।",
      imageTooLarge: "फ़ोटो 5 MB या उससे कम होनी चाहिए।",
    },
  };

  function detectLang(text) {
    if (/[\u0C00-\u0C7F]/.test(text || "")) return "te";
    if (/[\u0900-\u097F]/.test(text || "")) return "hi";
    return "en";
  }

  function msg(lang, key) {
    const bucket = UI_STRINGS[lang] || UI_STRINGS.en;
    return bucket[key] || UI_STRINGS.en[key];
  }

  function findLeafDivByText(root, text) {
    return [...root.querySelectorAll("div")].find(
      (d) => d.children.length === 0 && d.textContent.trim() === text
    );
  }

  async function fetchJsonWithTimeout(url, options = {}, lang = "en") {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      let data = null;
      try {
        data = await response.json();
      } catch (_) {
        data = null;
      }
      if (!response.ok) {
        const detail = data && typeof data.detail === "string" ? data.detail : msg(lang, "networkError");
        throw new Error(detail);
      }
      return data;
    } catch (err) {
      if (err && err.name === "AbortError") {
        throw new Error(msg(lang, "timeoutError"));
      }
      if (err instanceof Error && err.message && err.message !== "Failed to fetch") {
        throw err;
      }
      throw new Error(msg(lang, "networkError"));
    } finally {
      clearTimeout(timer);
    }
  }

  // 1. WEATHER AND PLAN (#Main)
  function initMainScreen() {
    const mainEl = document.getElementById("Main");
    if (!mainEl) return;

    const locationEl = findLeafDivByText(mainEl, "Krishna district, Andhra Pradesh");
    const tempEl = [...mainEl.querySelectorAll("div")].find(
      (d) => d.children.length === 1 && d.firstElementChild?.tagName === "SPAN" && d.textContent.includes("°C")
    );
    const rainChipEl = findLeafDivByText(mainEl, "Rain after 4 PM");

    const getRingParts = (labelText) => {
      const labelEl = findLeafDivByText(mainEl, labelText);
      const outer = labelEl ? labelEl.previousElementSibling : null;
      const valueEl = outer ? outer.querySelector("div > div") : null;
      return { outer, valueEl };
    };

    const rainRing = getRingParts("Rain");
    const humidityRing = getRingParts("Humidity");
    const windRing = getRingParts("Wind km/h");

    const suggestionPairs = [
      ["Skip irrigation", "Rain is expected"],
      ["Hold spraying", "Rain may wash it off"],
      ["Check lower leaves", "Look for brown spots"],
    ].map(([t, r]) => {
      const titleEl = findLeafDivByText(mainEl, t);
      return [titleEl, titleEl ? titleEl.nextElementSibling : null];
    });

    const setRing = (ring, pct, text) => {
      if (!ring.outer || !ring.valueEl) return;
      const clamped = Math.max(0, Math.min(100, pct));
      ring.outer.style.background = `conic-gradient(#DFF63B 0 ${clamped}%,rgba(255,255,255,.16) 0)`;
      ring.valueEl.textContent = text;
    };

    const clearSampleWeather = () => {
      if (locationEl) locationEl.textContent = "Checking location...";
      if (tempEl) tempEl.innerHTML = `--°<span style="font-size:44px">C</span>`;
      if (rainChipEl) rainChipEl.textContent = "Loading weather...";
      setRing(rainRing, 0, "--");
      setRing(humidityRing, 0, "--");
      setRing(windRing, 0, "--");
      suggestionPairs.forEach(([tEl, rEl], idx) => {
        if (tEl) tEl.textContent = idx === 0 ? "Loading plan..." : "";
        if (rEl) rEl.textContent = idx === 0 ? "Fetching live weather" : "";
      });
    };

    const renderPlan = (data) => {
      if (locationEl) locationEl.textContent = data.location;
      if (tempEl) tempEl.innerHTML = `${data.weather.temp_c}°<span style="font-size:44px">C</span>`;
      if (rainChipEl) rainChipEl.textContent = data.weather.condition;
      setRing(rainRing, data.weather.rain_pct, `${data.weather.rain_pct}%`);
      setRing(humidityRing, data.weather.humidity_pct, `${data.weather.humidity_pct}%`);
      const windFill = Math.round((data.weather.wind_kmh / 40) * 100);
      setRing(windRing, windFill, `${data.weather.wind_kmh}`);

      suggestionPairs.forEach(([tEl, rEl], idx) => {
        const action = data.actions && data.actions[idx];
        if (tEl) tEl.textContent = action ? action.title : "";
        if (rEl) rEl.textContent = action ? action.reason : "";
      });
    };

    const renderWeatherError = (errorText) => {
      if (locationEl) locationEl.textContent = "Weather unavailable";
      if (rainChipEl) rainChipEl.textContent = "Unavailable";
      suggestionPairs.forEach(([tEl, rEl], idx) => {
        if (tEl) tEl.textContent = idx === 0 ? "Could not load plan" : "";
        if (rEl) rEl.textContent = idx === 0 ? errorText : "";
      });
    };

    const loadPlan = async (coords) => {
      const lang = detectLang(navigator.language || "");
      const params = new URLSearchParams({ lang });
      if (coords) {
        params.set("lat", String(coords.latitude));
        params.set("lon", String(coords.longitude));
      }
      try {
        const data = await fetchJsonWithTimeout(`/api/plan?${params.toString()}`, {}, lang);
        renderPlan(data);
      } catch (err) {
        renderWeatherError(err.message);
      }
    };

    clearSampleWeather();
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => loadPlan(pos.coords),
        () => loadPlan(null),
        { timeout: 6000, maximumAge: 300000 }
      );
    } else {
      loadPlan(null);
    }
  }

  // 2. ASK (#Ask)
  function initAskScreen() {
    const askEl = document.getElementById("Ask");
    const wave = document.getElementById("wave");
    const mic = document.getElementById("mic");
    const typed = document.getElementById("typed");
    const q = document.getElementById("q");
    if (!askEl || !wave || !mic || !typed || !q) return;

    const askedLabel = findLeafDivByText(askEl, "You asked");
    const askedEl = askedLabel ? askedLabel.nextElementSibling : null;
    const headlineEl = findLeafDivByText(askEl, "Not today.");
    const answerEl = headlineEl ? headlineEl.nextElementSibling : null;
    const submitBtn = typed.querySelector("button");

    q.maxLength = MAX_CHAT_CHARS;

    const setAskReply = (questionText, headlineText, answerText) => {
      if (askedEl && questionText !== null) askedEl.textContent = questionText;
      if (headlineEl) headlineEl.textContent = headlineText;
      if (answerEl) answerEl.textContent = answerText;
    };

    const setWaveState = (stateName) => {
      wave.dataset.state = stateName;
      mic.textContent = stateName === "thinking" ? "Please wait" : "Tap to speak";
      mic.disabled = stateName === "thinking";
      if (submitBtn) submitBtn.disabled = stateName === "thinking";
    };

    setAskReply(
      "Ask anything about your crop",
      "Ready",
      "Type your question below in English, తెలుగు, or हिन्दी."
    );
    setWaveState("idle");

    mic.addEventListener("click", () => {
      if (wave.dataset.state !== "idle") return;
      const lang = detectLang(q.value);
      setAskReply(null, msg(lang, "voiceSoonTitle"), msg(lang, "voiceSoonDetail"));
    });

    typed.addEventListener("submit", async (e) => {
      e.preventDefault();
      const raw = q.value.trim();
      const lang = detectLang(raw);
      if (!raw) {
        setAskReply(null, msg(lang, "emptyQuestion"), "");
        return;
      }
      if (raw.length > MAX_CHAT_CHARS) {
        setAskReply(null, msg(lang, "tooLongQuestion"), "");
        return;
      }

      q.value = "";
      setAskReply(raw, msg(lang, "thinkingHeadline"), msg(lang, "thinkingAnswer"));
      setWaveState("thinking");

      try {
        const data = await fetchJsonWithTimeout(
          "/api/chat",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: raw, language: lang }),
          },
          lang
        );
        setAskReply(raw, data.headline, data.answer);
      } catch (err) {
        setAskReply(raw, "Error", err.message);
      } finally {
        setWaveState("idle");
      }
    });
  }

  // 3. LEAF SCAN (#Scan)
  function initScanScreen() {
    const scanEl = document.getElementById("Scan");
    if (!scanEl) return;

    const bgImg = scanEl.querySelector("img");
    const subtitleEl = findLeafDivByText(scanEl, "Tomato, plot 1");
    const problemEl = findLeafDivByText(scanEl, "Early blight");
    const barEl = problemEl ? problemEl.nextElementSibling : null;
    const confidenceEl = barEl ? barEl.nextElementSibling : null;
    const step1Title = findLeafDivByText(scanEl, "Remove spotted leaves");
    const step1Detail = step1Title ? step1Title.nextElementSibling : null;
    const step2Title = findLeafDivByText(scanEl, "Confirm before spraying");
    const step2Detail = step2Title ? step2Title.nextElementSibling : null;
    const scanBtn = [...scanEl.querySelectorAll("button")].find(
      (b) => b.textContent.trim() === "Scan again"
    );
    if (!scanBtn) return;

    let currentPreviewUrl = null;
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/jpeg,image/png,image/webp";
    fileInput.hidden = true;
    document.body.appendChild(fileInput);

    const setBar = (widthPct, color = "#DFF63B") => {
      if (!barEl) return;
      if (!widthPct) {
        barEl.style.background = "rgba(255,255,255,.2)";
        return;
      }
      barEl.style.background = `linear-gradient(90deg,${color} ${widthPct}%,rgba(255,255,255,.2) ${widthPct}%)`;
    };

    const setSteps = (s1, s2) => {
      if (step1Title) step1Title.textContent = s1 || "";
      if (step1Detail) step1Detail.textContent = "";
      if (step2Title) step2Title.textContent = s2 || "";
      if (step2Detail) step2Detail.textContent = "";
    };

    const clearSampleScan = () => {
      if (subtitleEl) subtitleEl.textContent = "Take or choose a leaf photo";
      if (problemEl) problemEl.textContent = "No scan yet";
      setBar(null);
      if (confidenceEl) confidenceEl.textContent = "Tap Scan again to upload a photo";
      setSteps("Upload a clear leaf photo", "Ask an agriculture officer before spraying");
    };

    clearSampleScan();

    scanBtn.addEventListener("click", () => {
      fileInput.value = "";
      fileInput.click();
    });

    fileInput.addEventListener("change", async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;

      const lang = "en";
      const hasAllowedExt = /\.(jpe?g|png|webp)$/i.test(file.name || "");
      if (!ALLOWED_IMAGE_TYPES.has(file.type) && !hasAllowedExt) {
        if (problemEl) problemEl.textContent = "Invalid photo";
        if (confidenceEl) confidenceEl.textContent = msg(lang, "invalidImage");
        setBar(null);
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        if (problemEl) problemEl.textContent = "Photo too large";
        if (confidenceEl) confidenceEl.textContent = msg(lang, "imageTooLarge");
        setBar(null);
        return;
      }

      if (bgImg) {
        if (currentPreviewUrl) URL.revokeObjectURL(currentPreviewUrl);
        currentPreviewUrl = URL.createObjectURL(file);
        bgImg.src = currentPreviewUrl;
        bgImg.style.top = "0px";
      }

      if (subtitleEl) subtitleEl.textContent = "Selected leaf photo";
      if (problemEl) problemEl.textContent = "Checking leaf...";
      if (confidenceEl) confidenceEl.textContent = "Analyzing photo...";
      setBar(null);
      setSteps("Checking leaf condition...", "");
      scanBtn.disabled = true;

      try {
        const formData = new FormData();
        formData.append("image", file);
        formData.append("lang", lang);

        const data = await fetchJsonWithTimeout(
          "/api/scan",
          { method: "POST", body: formData },
          lang
        );

        const conf = CONFIDENCE_BAR_WIDTH[data.confidence] ? data.confidence : "low";
        const confTitle = conf.charAt(0).toUpperCase() + conf.slice(1);

        if (!data.is_plant_leaf) {
          if (problemEl) problemEl.textContent = data.problem || "Not a plant leaf";
          if (confidenceEl) confidenceEl.textContent = "Unclear — please photo a plant leaf";
          setBar("20%", "#FFB08A");
        } else if (data.not_sure) {
          if (problemEl) problemEl.textContent = data.problem || "Result unclear";
          if (confidenceEl) confidenceEl.textContent = `Unclear (${confTitle} confidence)`;
          setBar(CONFIDENCE_BAR_WIDTH[conf], "#FFB08A");
        } else {
          if (problemEl) problemEl.textContent = data.problem;
          if (confidenceEl) confidenceEl.textContent = `${confTitle} confidence`;
          setBar(CONFIDENCE_BAR_WIDTH[conf], "#DFF63B");
        }

        const steps = Array.isArray(data.steps) ? data.steps : [];
        setSteps(steps[0] || "", steps[1] || "");
      } catch (err) {
        if (problemEl) problemEl.textContent = "Scan failed";
        if (confidenceEl) confidenceEl.textContent = err.message;
        setBar(null);
        setSteps("Check connection and try again", "");
      } finally {
        scanBtn.disabled = false;
      }
    });
  }

  initMainScreen();
  initAskScreen();
  initScanScreen();
})();
