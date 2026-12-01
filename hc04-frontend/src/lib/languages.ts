import type { PreferredLanguage } from "@/types/api";

export interface LanguageOption {
  code: PreferredLanguage;
  optionLabel: string;
  nativeName: string;
  reportTitle: string;
  whenToTakeTitle: string;
  alertsTitle: string;
  duplicatesTitle: string;
  nextStepsTitle: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: "en",
    optionLabel: "English",
    nativeName: "English",
    reportTitle: "Medication Safety Report",
    whenToTakeTitle: "When to Take Your Medicines",
    alertsTitle: "Safety Alerts & Precautions",
    duplicatesTitle: "Possible Duplicate Ingredients",
    nextStepsTitle: "Recommended Next Steps",
  },
  {
    code: "hi",
    optionLabel: "English + Hindi (हिन्दी)",
    nativeName: "हिन्दी (Hindi)",
    reportTitle: "दवा सुरक्षा रिपोर्ट",
    whenToTakeTitle: "दवाइयाँ कब और कैसे लें (Schedule)",
    alertsTitle: "सुरक्षा चेतावनियाँ",
    duplicatesTitle: "संभावित दोहरे सक्रिय घटक",
    nextStepsTitle: "आगे क्या करें",
  },
  {
    code: "te",
    optionLabel: "English + Telugu (తెలుగు)",
    nativeName: "తెలుగు (Telugu)",
    reportTitle: "మందుల భద్రతా నివేదిక",
    whenToTakeTitle: "మందులు ఎప్పుడు తీసుకోవాలి (Schedule)",
    alertsTitle: "భద్రతా హెచ్చరికలు",
    duplicatesTitle: "ఒకే రకమైన క్రియాశీలక పదార్థాలు",
    nextStepsTitle: "తదుపరి సూచనలు",
  },
  {
    code: "ml",
    optionLabel: "English + Malayalam (മലയാളം)",
    nativeName: "മലയാളം (Malayalam)",
    reportTitle: "മരുന്ന് സുരക്ഷാ റിപ്പോർട്ട്",
    whenToTakeTitle: "മരുന്നുകൾ എപ്പോൾ കഴിക്കണം (Schedule)",
    alertsTitle: "സുരക്ഷാ മുന്നറിയിപ്പുകൾ",
    duplicatesTitle: "സമാനമായ ചേരുവകൾ",
    nextStepsTitle: "അടുത്ത നിർദേശങ്ങൾ",
  },
  {
    code: "ta",
    optionLabel: "English + Tamil (தமிழ்)",
    nativeName: "தமிழ் (Tamil)",
    reportTitle: "மருந்து பாதுகாப்பு அறிக்கை",
    whenToTakeTitle: "மருந்துகளை எப்போது எடுக்க வேண்டும் (Schedule)",
    alertsTitle: "பாதுகாப்பு எச்சரிக்கைகள்",
    duplicatesTitle: "ஒரே மாதிரியான மூலப்பொருட்கள்",
    nextStepsTitle: "அடுத்தகட்ட நடவடிக்கைகள்",
  },
  {
    code: "kn",
    optionLabel: "English + Kannada (ಕನ್ನಡ)",
    nativeName: "ಕನ್ನಡ (Kannada)",
    reportTitle: "ಔಷಧಿ ಸುರಕ್ಷತಾ ವರದಿ",
    whenToTakeTitle: "ಔಷಧಿಗಳನ್ನು ಯಾವಾಗ ತೆಗೆದುಕೊಳ್ಳಬೇಕು (Schedule)",
    alertsTitle: "ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆಗಳು",
    duplicatesTitle: "ಒಂದೇ ರೀತಿಯ ಸಕ್ರಿಯ ಘಟಕಗಳು",
    nextStepsTitle: "ಮುಂದಿನ ಕ್ರಮಗಳು",
  },
  {
    code: "mr",
    optionLabel: "English + Marathi (मराठी)",
    nativeName: "मराठी (Marathi)",
    reportTitle: "औषध सुरक्षा अहवाल",
    whenToTakeTitle: "औषधे कधी घ्यावीत (Schedule)",
    alertsTitle: "सुरक्षा सूचना",
    duplicatesTitle: "समान सक्रिय घटक",
    nextStepsTitle: "पुढील पावले",
  },
  {
    code: "bn",
    optionLabel: "English + Bengali (বাংলা)",
    nativeName: "বাংলা (Bengali)",
    reportTitle: "ওষুধের নিরাপত্তা প্রতিবেদন",
    whenToTakeTitle: "কখন ওষুধ খাবেন (Schedule)",
    alertsTitle: "নিরাপত্তা সতর্কতা",
    duplicatesTitle: "একই ধরনের সক্রিয় উপাদান",
    nextStepsTitle: "পরবর্তী করণীয়",
  },
];

export function getLanguageMeta(code?: string | null): LanguageOption {
  return (
    SUPPORTED_LANGUAGES.find((lang) => lang.code === code) ??
    SUPPORTED_LANGUAGES[0]
  );
}
