import re

_TELUGU_RE = re.compile(r"[\u0C00-\u0C7F]")
_HINDI_RE = re.compile(r"[\u0900-\u097F]")

SUPPORTED_LANGS = {"en", "te", "hi"}

_MESSAGES: dict[str, dict[str, str]] = {
    "empty_message": {
        "en": "Please enter a question first.",
        "te": "దయచేసి ముందుగా ఒక ప్రశ్నను నమోదు చేయండి.",
        "hi": "कृपया पहले अपना प्रश्न लिखें।",
    },
    "message_too_long": {
        "en": "Please keep your question under 200 characters.",
        "te": "దయచేసి మీ ప్రశ్నను 200 అక్షరాలలోపు ఉంచండి.",
        "hi": "कृपया अपना प्रश्न 200 अक्षरों से कम रखें।",
    },
    "invalid_image": {
        "en": "Please upload a valid JPEG, PNG, or WebP photo.",
        "te": "దయచేసి చెల్లుబాటు అయ్యే JPEG, PNG లేదా WebP ఫోటోను అప్‌లోడ్ చేయండి.",
        "hi": "कृपया एक मान्य JPEG, PNG या WebP फ़ोटो अपलोड करें।",
    },
    "image_too_large": {
        "en": "Photo is too large. Please keep it under 5 MB.",
        "te": "ఫోటో చాలా పెద్దదిగా ఉంది. దయచేసి 5 MB లోపు ఉంచండి.",
        "hi": "फ़ोटो बहुत बड़ी है। कृपया इसे 5 MB से कम रखें।",
    },
    "invalid_location": {
        "en": "Location coordinates are not valid.",
        "te": "స్థానం వివరాలు సరైనవి కావు.",
        "hi": "स्थान के निर्देशांक मान्य नहीं हैं।",
    },
    "rate_limited": {
        "en": "Too many requests right now. Please wait a moment and try again.",
        "te": "ఇప్పుడు చాలా అభ్యర్థనలు వస్తున్నాయి. దయచేసి కొద్దిసేపు ఆగి మళ్లీ ప్రయత్నించండి.",
        "hi": "अभी बहुत अधिक अनुरोध आ रहे हैं। कृपया थोड़ी देर बाद फिर प्रयास करें।",
    },
    "timeout": {
        "en": "The service took too long to respond. Please try again.",
        "te": "సేవ నుండి సమాధానం రావడానికి చాలా సమయం పట్టింది. దయచేసి మళ్లీ ప్రయత్నించండి.",
        "hi": "सेवा से जवाब आने में बहुत समय लगा। कृपया फिर प्रयास करें।",
    },
    "service_unavailable": {
        "en": "Unable to reach the assistant right now. Please try again shortly.",
        "te": "ప్రస్తుతం సహాయకుడిని సంప్రదించడం సాధ్యం కావడం లేదు. కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.",
        "hi": "अभी सहायक से संपर्क नहीं हो पा रहा है। कृपया थोड़ी देर बाद फिर प्रयास करें।",
    },
    "missing_api_key": {
        "en": "Service is not configured yet. Please add the required API key.",
        "te": "సేవ ఇంకా కాన్ఫిగర్ చేయబడలేదు. దయచేసి API కీని జోడించండి.",
        "hi": "सेवा अभी कॉन्फ़िगर नहीं है। कृपया आवश्यक API कुंजी जोड़ें।",
    },
    "weather_unavailable": {
        "en": "Unable to load live weather right now. Please try again shortly.",
        "te": "ప్రస్తుతం ప్రత్యక్ష వాతావరణం లోడ్ చేయడం సాధ్యం కావడం లేదు. మళ్లీ ప్రయత్నించండి.",
        "hi": "अभी ताज़ा मौसम की जानकारी लोड नहीं हो सकी। कृपया फिर प्रयास करें।",
    },
}


def normalize_language(lang: str | None, text: str = "") -> str:
    """Resolve language code from explicit value or Unicode script in text."""
    if lang:
        cleaned = lang.strip().lower()
        if cleaned in SUPPORTED_LANGS:
            return cleaned
        if cleaned.startswith("te"):
            return "te"
        if cleaned.startswith("hi"):
            return "hi"
        if cleaned.startswith("en"):
            return "en"
    if text:
        if _TELUGU_RE.search(text):
            return "te"
        if _HINDI_RE.search(text):
            return "hi"
    return "en"


def get_error_message(key: str, lang: str | None = "en") -> str:
    """Return a friendly localized error message for the given error key."""
    resolved = normalize_language(lang)
    bucket = _MESSAGES.get(key, _MESSAGES["service_unavailable"])
    return bucket.get(resolved, bucket["en"])
