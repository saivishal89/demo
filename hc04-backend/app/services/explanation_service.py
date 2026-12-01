from app.config import settings

_SEVERITY_LABELS: dict[str, dict[str, str]] = {
    "hi": {"high": "उच्च जोखिम", "moderate": "मध्यम जोखिम", "caution": "सावधानी", "unknown": "असत्यापित"},
    "te": {"high": "అధిక ప్రమాదం", "moderate": "మధ్యస్థ ప్రమాదం", "caution": "జాగ్రత్త", "unknown": "నిర్ధారించబడలేదు"},
    "ml": {"high": "ഉയർന്ന അപകടസാധ്യത", "moderate": "മിതമായ അപകടസാധ്യത", "caution": "ജാഗ്രത", "unknown": "സ്ഥിരീകരിക്കാനായില്ല"},
    "ta": {"high": "அதிக ஆபத்து", "moderate": "மிதமான ஆபத்து", "caution": "எச்சரிக்கை", "unknown": "உறுதிசெய்யப்படவில்லை"},
    "kn": {"high": "ಹೆಚ್ಚಿನ ಅಪಾಯ", "moderate": "ಮಧ್ಯಮ ಅಪಾಯ", "caution": "ಎಚ್ಚರಿಕೆ", "unknown": "ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ"},
    "mr": {"high": "उच्च धोका", "moderate": "मध्यम धोका", "caution": "सावधगिरी", "unknown": "पडताळणी नाही"},
    "bn": {"high": "উচ্চ ঝুঁকি", "moderate": "মাঝারি ঝুঁকি", "caution": "সতর্কতা", "unknown": "যাচাই করা যায়নি"},
}

_INTERACTION_TEMPLATES: dict[str, str] = {
    "hi": "{meds} के बीच संभावित दवा परस्पर क्रिया हो सकती है ({sev})। कृपया अपने डॉक्टर या फार्मासिस्ट से सलाह लिए बिना कोई भी दवा बंद न करें या न बदलें।",
    "te": "{meds} మందుల మధ్య పరస్పర ప్రభావం ఉండే అవకాశం ఉంది ({sev})। దయచేసి మీ వైద్యుడు లేదా ఫార్మసిస్ట్‌ను సంప్రదించే వరకు మందులను మార్చవద్దు లేదా ఆపవద్దు.",
    "ml": "{meds} എന്നീ മരുന്നുകൾ തമ്മിൽ പ്രതിപ്രവർത്തനത്തിന് സാധ്യതയുണ്ട് ({sev}). ഡോക്ടറുടെയോ ഫാർമസിസ്റ്റിന്റെയോ നിർദേശമില്ലാതെ മരുന്നുകൾ മാറ്റുകയോ നിർത്തുകയോ ചെയ്യരുത്.",
    "ta": "{meds} மருந்துகளுக்கு இடையே வினைபுரியும் வாய்ப்பு உள்ளது ({sev}). மருத்துவர் அல்லது மருந்தாளரின் ஆலோசனையின்றி மருந்துகளை மாற்றவோ நிறுத்தவோ வேண்டாம்.",
    "kn": "{meds} ಔಷಧಿಗಳ ನಡುವೆ ಪರಸ್ಪರ ಕ್ರಿಯೆಯ ಸಾಧ್ಯತೆ ಇದೆ ({sev}). ವೈದ್ಯರು ಅಥವಾ ಫಾರ್ಮಸಿಸ್ಟ್ ಸಲಹೆಯಿಲ್ಲದೆ ಔಷಧಿಗಳನ್ನು ಬದಲಾಯಿಸಬೇಡಿ ಅಥವಾ ನಿಲ್ಲಿಸಬೇಡಿ.",
    "mr": "{meds} या औषधांमध्ये परस्परसंवाद होण्याची शक्यता आहे ({sev}). डॉक्टरांच्या किंवा फार्मासिस्टच्या सल्ल्याशिवाय औषधे बदलू नका किंवा बंद करू नका.",
    "bn": "{meds} ওষুধগুলোর মধ্যে পারস্পরিক ক্রিয়া হতে পারে ({sev})। ডাক্তার বা ফার্মাসিস্টের পরামর্শ ছাড়া ওষুধ পরিবর্তন বা বন্ধ করবেন না।",
}

_DUPLICATE_TEMPLATES: dict[str, str] = {
    "hi": "{meds} दोनों में एक ही सक्रिय घटक ({ings}) मौजूद है। अपने डॉक्टर या फार्मासिस्ट से अपनी पूरी दवा सूची की जांच कराएं।",
    "te": "{meds} మందులలో ఒకే క్రియాశీలక పదార్థం ({ings}) ఉంది. మీ పూర్తి మందుల జాబితాను వైద్యుడు లేదా ఫార్మసిస్ట్‌తో సమీక్షించండి.",
    "ml": "{meds} എന്നീ മരുന്നുകളിൽ ഒരേ സജീവ ഘടകം ({ings}) അടങ്ങിയിരിക്കുന്നു. നിങ്ങളുടെ മുഴുവൻ മരുന്ന് പട്ടികയും ഡോക്ടറെയോ ഫാർമസിസ്റ്റിനെയോ കാണിച്ച് പരിശോധിക്കുക.",
    "ta": "{meds} மருந்துகளில் ஒரே செயலில் உள்ள மூலப்பொருள் ({ings}) உள்ளது. உங்கள் முழு மருந்து பட்டியலையும் மருத்துவர் அல்லது மருந்தாளரிடம் சரிபார்க்கவும்.",
    "kn": "{meds} ಔಷಧಿಗಳಲ್ಲಿ ಒಂದೇ ಸಕ್ರಿಯ ಘಟಕ ({ings}) ಇದೆ. ನಿಮ್ಮ ಸಂಪೂರ್ಣ ಔಷಧಿ ಪಟ್ಟಿಯನ್ನು ವೈದ್ಯರು ಅಥವಾ ಫಾರ್ಮಸಿಸ್ಟ್‌ರಿಂದ ಪರಿಶೀಲಿಸಿ.",
    "mr": "{meds} या औषधांमध्ये एकच सक्रिय घटक ({ings}) आहे. कृपया तुमच्या संपूर्ण औषधांच्या यादीची डॉक्टरांकडून तपासणी करून घ्या.",
    "bn": "{meds} ওষুধগুলোতে একই সক্রিয় উপাদান ({ings}) রয়েছে। আপনার সম্পূর্ণ ওষুধের তালিকা ডাক্তার বা ফার্মাসিস্টকে দিয়ে যাচাই করুন।",
}

_FREQUENCY_PHRASES: dict[str, dict[str, str]] = {
    "en": {
        "once daily": "Once daily (every 24 hours)",
        "twice daily": "Twice daily (morning and evening)",
        "three times daily": "Three times daily (morning, afternoon, and night)",
        "as needed": "Only when needed, as directed by your doctor",
        "at bedtime": "At night before sleeping",
    },
    "hi": {
        "once daily": "दिन में एक बार (हर 24 घंटे में, डॉक्टर के बताए समय पर)",
        "twice daily": "दिन में दो बार (सुबह और शाम)",
        "three times daily": "दिन में तीन बार (सुबह, दोपहर और रात)",
        "as needed": "केवल आवश्यकता होने पर (डॉक्टर के निर्देशानुसार)",
        "at bedtime": "रात को सोने से पहले",
    },
    "te": {
        "once daily": "రోజుకు ఒకసారి (ప్రతి 24 గంటలకు ఒకసారి)",
        "twice daily": "రోజుకు రెండుసార్లు (ఉదయం మరియు రాత్రి)",
        "three times daily": "రోజుకు మూడుసార్లు (ఉదయం, మధ్యాహ్నం మరియు రాత్రి)",
        "as needed": "అవసరమైనప్పుడు మాత్రమే (వైద్యుల సూచన ప్రకారం)",
        "at bedtime": "రాత్రి పడుకునే ముందు",
    },
    "ml": {
        "once daily": "ദിവസത്തിൽ ഒരിക്കൽ (24 മണിക്കൂറിൽ ഒരിക്കൽ)",
        "twice daily": "ദിവസത്തിൽ രണ്ടുതവണ (രാവിലെയും രാത്രിയും)",
        "three times daily": "ദിവസത്തിൽ മൂന്നുതവണ (രാവിലെ, ഉച്ചയ്ക്ക്, രാത്രി)",
        "as needed": "ആവശ്യമുള്ളപ്പോൾ മാത്രം (ഡോക്ടറുടെ നിർദേശപ്രകാരം)",
        "at bedtime": "രാത്രി ഉറങ്ങുന്നതിന് മുമ്പ്",
    },
    "ta": {
        "once daily": "ஒரு நாளைக்கு ஒரு முறை (24 மணி நேரத்திற்கு ஒரு முறை)",
        "twice daily": "ஒரு நாளைக்கு இரண்டு முறை (காலை மற்றும் இரவு)",
        "three times daily": "ஒரு நாளைக்கு மூன்று முறை (காலை, மதியம் மற்றும் இரவு)",
        "as needed": "தேவைப்படும்போது மட்டும் (மருத்துவர் ஆலோசனைப்படி)",
        "at bedtime": "இரவு தூங்கும் முன்",
    },
    "kn": {
        "once daily": "ದಿನಕ್ಕೆ ಒಂದು ಬಾರಿ (ಪ್ರತಿ 24 ಗಂಟೆಗೊಮ್ಮೆ)",
        "twice daily": "ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ (ಬೆಳಿಗ್ಗೆ ಮತ್ತು ರಾತ್ರಿ)",
        "three times daily": "ದಿನಕ್ಕೆ ಮೂರು ಬಾರಿ (ಬೆಳಿಗ್ಗೆ, ಮಧ್ಯಾಹ್ನ ಮತ್ತು ರಾತ್ರಿ)",
        "as needed": "ಅಗತ್ಯವಿರುವಾಗ ಮಾತ್ರ (ವೈದ್ಯರ ಸಲಹೆಯಂತೆ)",
        "at bedtime": "ರಾತ್ರಿ ಮಲಗುವ ಮುನ್ನ",
    },
    "mr": {
        "once daily": "दिवसातून एकदा (दर 24 तासांनी)",
        "twice daily": "दिवसातून दोनदा (सकाळी आणि रात्री)",
        "three times daily": "दिवसातून तीनदा (सकाळी, दुपारी आणि रात्री)",
        "as needed": "फक्त गरज असताना (डॉक्टरांच्या सल्ल्यानुसार)",
        "at bedtime": "रात्री झोपण्यापूर्वी",
    },
    "bn": {
        "once daily": "দিনে একবার (প্রতি ২৪ ঘণ্টায় একবার)",
        "twice daily": "দিনে দুইবার (সকাল ও রাতে)",
        "three times daily": "দিনে তিনবার (সকাল, দুপুর ও রাতে)",
        "as needed": "শুধুমাত্র প্রয়োজনে (ডাক্তারের পরামর্শ অনুযায়ী)",
        "at bedtime": "রাতে ঘুমানোর আগে",
    },
}

_SCHEDULE_PREFIX: dict[str, str] = {
    "en": "Take {dose} ({route}) — {timing}. Follow your doctor's prescription.",
    "hi": "खुराक: {dose} ({route}) — कब लें: {timing}। डॉक्टर के निर्देशानुसार लें।",
    "te": "మోతాదు: {dose} ({route}) — ఎప్పుడు తీసుకోవాలి: {timing}. వైద్యుల సూచన ప్రకారం తీసుకోండి.",
    "ml": "അളവ്: {dose} ({route}) — എപ്പോൾ കഴിക്കണം: {timing}. ഡോക്ടറുടെ നിർദേശപ്രകാരം കഴിക്കുക.",
    "ta": "அளவு: {dose} ({route}) — எப்போது எடுக்க வேண்டும்: {timing}. மருத்துவர் அறிவுரைப்படி எடுக்கவும்.",
    "kn": "ಪ್ರಮಾಣ: {dose} ({route}) — ಯಾವಾಗ ತೆಗೆದುಕೊಳ್ಳಬೇಕು: {timing}. ವೈದ್ಯರ ಸಲಹೆಯಂತೆ ತೆಗೆದುಕೊಳ್ಳಿ.",
    "mr": "डोस: {dose} ({route}) — कधी घ्यावे: {timing}. डॉक्टरांच्या सूचनेनुसार घ्या.",
    "bn": "মাত্রা: {dose} ({route}) — কখন খাবেন: {timing}। ডাক্তারের নির্দেশ অনুযায়ী গ্রহণ করুন।",
}

_DISCLAIMERS: dict[str, str] = {
    "hi": "यह रिपोर्ट केवल सहायता के लिए है और पेशेवर चिकित्सा सलाह का विकल्प नहीं है। डॉक्टर या फार्मासिस्ट से पूछे बिना दवा बंद न करें या न बदलें।",
    "te": "ఈ నివేదిక కేవలం సమాచార సహాయం కోసం మాత్రమే. ఇది వైద్యుల సలహాకు ప్రత్యామ్నాయం కాదు. వైద్యుడిని సంప్రదించకుండా మందులు ఆపవద్దు.",
    "ml": "ഈ റിപ്പോർട്ട് സഹായത്തിനായി മാത്രമാണ്; ഇത് ഡോക്ടറുടെ വൈദ്യോപദേശത്തിന് പകരമല്ല. ഡോക്ടറെയോ ഫാർമസിസ്റ്റിനെയോ ചോദിക്കാതെ മരുന്ന് നിർത്തരുത്.",
    "ta": "இந்த அறிக்கை தகவல் உதவிக்கு மட்டுமே; மருத்துவ ஆலோசனைக்கு மாற்றல்ல. மருத்துவர் ஆலோசனையின்றி மருந்துகளை நிறுத்த வேண்டாம்.",
    "kn": "ಈ ವರದಿಯು ಮಾಹಿತಿ ಸಹಾಯಕ್ಕಾಗಿ ಮಾತ್ರ; ವೈದ್ಯಕೀಯ ಸಲಹೆಗೆ ಪರ್ಯಾಯವಲ್ಲ. ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸದೆ ಔಷಧಿಗಳನ್ನು ನಿಲ್ಲಿಸಬೇಡಿ.",
    "mr": "हा अहवाल केवळ मदतीसाठी आहे; तो वैद्यकीय सल्ल्याचा पर्याय नाही. डॉक्टरांच्या सल्ल्याशिवाय औषधे बंद करू नका.",
    "bn": "এই প্রতিবেদনটি শুধুমাত্র সহায়তার জন্য; এটি চিকিৎসকের পরামর্শের বিকল্প নয়। ডাক্তারের পরামর্শ ছাড়া ওষুধ বন্ধ করবেন না।",
}

_NEXT_STEP_FOOTER: dict[str, str] = {
    "hi": "यह प्रिंट की गई दवा सूची और रिपोर्ट अपने डॉक्टर या फार्मासिस्ट को दिखाएं। बिना सलाह के कोई दवा बंद न करें।",
    "te": "ఈ ప్రింట్ చేసిన మందుల జాబితా మరియు నివేదికను మీ వైద్యుడు లేదా ఫార్మసిస్ట్‌కు చూపించండి.",
    "ml": "ഈ പ്രിന്റ് ചെയ്ത മരുന്ന് പട്ടികയും റിപ്പോർട്ടും നിങ്ങളുടെ ഡോക്ടറെയോ ഫാർമസിസ്റ്റിനെയോ കാണിക്കുക.",
    "ta": "இந்த அச்சிடப்பட்ட மருந்துப் பட்டியல் மற்றும் அறிக்கையை உங்கள் மருத்துவர் அல்லது மருந்தாளரிடம் காண்பிக்கவும்.",
    "kn": "ಈ ಮುದ್ರಿತ ಔಷಧಿ ಪಟ್ಟಿ ಮತ್ತು ವರದಿಯನ್ನು ನಿಮ್ಮ ವೈದ್ಯರು ಅಥವಾ ಫಾರ್ಮಸಿಸ್ಟ್‌ಗೆ ತೋರಿಸಿ.",
    "mr": "ही प्रिंट केलेली औषधांची यादी आणि अहवाल तुमच्या डॉक्टरांना किंवा फार्मासिस्टला दाखवा.",
    "bn": "এই প্রিন্ট করা ওষুধের তালিকা এবং প্রতিবেদনটি আপনার ডাক্তার বা ফার্মাসিস্টকে দেখান।",
}


def explain_interaction(
    medications_involved: list[str],
    severity: str,
    reference_description: str,
    recommendation: str,
    language: str = "en",
) -> tuple[str, str | None]:
    """Generate plain-language explanation grounded in verified reference text."""
    med_pair = " and ".join(medications_involved)
    plain = (
        f"{med_pair} may interact ({severity} risk level in reference data). "
        f"{reference_description} {recommendation} "
        "Do not change or stop your medicines without consulting your doctor or pharmacist."
    )

    if language in _INTERACTION_TEMPLATES:
        sev_local = _SEVERITY_LABELS.get(language, {}).get(severity, severity)
        localized = _INTERACTION_TEMPLATES[language].format(meds=med_pair, sev=sev_local)
        return plain, localized

    if settings.llm_provider != "none" and settings.llm_api_key:
        return plain, None

    return plain, None


def explain_duplicate(
    medications_involved: list[str],
    shared_ingredients: list[str],
    language: str = "en",
) -> tuple[str, str | None]:
    """Generate non-alarmist explanation for overlapping active ingredients."""
    meds = ", ".join(medications_involved)
    ingredients = ", ".join(shared_ingredients)
    plain = (
        f"{meds} both contain the active ingredient {ingredients}. "
        "Taking multiple products with the same ingredient can unintentionally increase your total dose. "
        "Ask your doctor or pharmacist to review your full list."
    )

    if language in _DUPLICATE_TEMPLATES:
        localized = _DUPLICATE_TEMPLATES[language].format(meds=meds, ings=ingredients)
        return plain, localized

    return plain, None


def format_medication_instruction(
    dose: str | None,
    frequency: str | None,
    route: str | None,
    language: str = "en",
) -> str:
    """Format clear 'when to take' medication timing guidance in the selected language."""
    lang = language if language in _SCHEDULE_PREFIX else "en"
    freq_key = (frequency or "").strip().lower()
    timing = _FREQUENCY_PHRASES.get(lang, _FREQUENCY_PHRASES["en"]).get(
        freq_key,
        frequency or "As prescribed by your doctor",
    )
    dose_text = dose.strip() if dose and dose.strip() else "1 prescribed dose"
    route_text = route.strip() if route and route.strip() else "oral"
    return _SCHEDULE_PREFIX[lang].format(dose=dose_text, route=route_text, timing=timing)


def get_localized_disclaimer(language: str = "en") -> str | None:
    """Return translated disclaimer when a non-English language is selected."""
    return _DISCLAIMERS.get(language)


def get_localized_next_step_note(language: str = "en") -> list[str]:
    """Return localized guidance steps for the patient report."""
    note = _NEXT_STEP_FOOTER.get(language)
    return [note] if note else []
