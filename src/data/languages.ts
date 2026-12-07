import { LanguageCode, LanguageMeta } from "@/types/katha";

export const LANGUAGES: Record<LanguageCode, LanguageMeta> = {
  en: {
    code: "en",
    name: "English",
    nativeName: "English",
    speechLang: "en-IN",
    fallbackSpeechLangs: ["en-IN", "en-GB", "en-US"],
    auntyName: "Shanta Maasi",
    auntyGreeting:
      "Om Namah Shivaya, beta. Sit comfortably, take a gentle breath, and listen with a peaceful heart as we share this sacred Katha of Lord Shiva.",
    auntyBlessing:
      "Har Har Mahadev. May Bholenath's calm, wisdom, and gentle grace stay with you and your whole family today and always.",
    preferredVoiceHints: ["heera", "neerja", "raveena", "veena", "lekha", "aditi", "samantha", "karen", "female", "natural"],
  },
  hi: {
    code: "hi",
    name: "Hindi",
    nativeName: "हिन्दी",
    speechLang: "hi-IN",
    fallbackSpeechLangs: ["hi-IN", "hi"],
    auntyName: "शांता मौसी",
    auntyGreeting:
      "ॐ नमः शिवाय बेटा। आराम से बैठ जाइए, गहरी और शांत सांस लीजिए, और प्रेम से भगवान शिव की यह पावन कथा सुनिए।",
    auntyBlessing:
      "हर हर महादेव। भोलेनाथ की शांति, करुणा और कृपा सदा आप पर और आपके परिवार पर बनी रहे।",
    preferredVoiceHints: ["swara", "kalpana", "hemant", "google हिन्दी", "lekha", "female", "natural"],
  },
  mr: {
    code: "mr",
    name: "Marathi",
    nativeName: "मराठी",
    speechLang: "mr-IN",
    fallbackSpeechLangs: ["mr-IN", "hi-IN"],
    auntyName: "शांता मावशी",
    auntyGreeting:
      "ॐ नमः शिवाय बाळा. शांतपणे बसून एक दीर्घ श्वास घे, आणि मनापासून भगवान शंकराची ही पवित्र कथा ऐक.",
    auntyBlessing:
      "हर हर महादेव. भोलेनाथाची शांती, कृपा आणि आशीर्वाद तुझ्या आणि तुझ्या कुटुंबाच्या पाठीशी सदैव राहो.",
    preferredVoiceHints: ["aarohi", "manohar", "google मराठी", "swara", "female", "natural"],
  },
  gu: {
    code: "gu",
    name: "Gujarati",
    nativeName: "ગુજરાતી",
    speechLang: "gu-IN",
    fallbackSpeechLangs: ["gu-IN", "hi-IN"],
    auntyName: "શાંતા માસી",
    auntyGreeting:
      "ૐ નમઃ શિવાય દીકરા. આરામથી બેસી જાઓ, ઊંડો અને શાંત શ્વાસ લો, અને શ્રદ્ધાથી ભગવાન શિવની આ પવિત્ર કથા સાંભળો.",
    auntyBlessing:
      "હર હર મહાદેવ. ભોળાનાથની શાંતિ, કરુણા અને કૃપા સદાય તમારા અને તમારા પરિવાર પર વરસતી રહે.",
    preferredVoiceHints: ["dhwani", "niranjan", "google ગુજરાતી", "female", "natural"],
  },
  bn: {
    code: "bn",
    name: "Bengali",
    nativeName: "বাংলা",
    speechLang: "bn-IN",
    fallbackSpeechLangs: ["bn-IN", "bn-BD", "hi-IN"],
    auntyName: "শান্তা মাসি",
    auntyGreeting:
      "ওঁ নমঃ শিবায়। শান্ত হয়ে বসো সোনা, একটি গভীর নিঃশ্বাস নাও, আর ভক্তিভরে মহাদেবের এই পবিত্র কথা শোনো।",
    auntyBlessing:
      "হর হর মহাদেব। ভোলেবাবা ও মা পার্বতীর আশীর্বাদ ও শান্তি সর্বদা তোমার ও তোমার পরিবারের সাথে থাকুক।",
    preferredVoiceHints: ["tanishaa", "bashkar", "nabanita", "google বাংলা", "female", "natural"],
  },
  ta: {
    code: "ta",
    name: "Tamil",
    nativeName: "தமிழ்",
    speechLang: "ta-IN",
    fallbackSpeechLangs: ["ta-IN", "ta-SG", "en-IN"],
    auntyName: "சாந்தா அத்தை",
    auntyGreeting:
      "ஓம் நமசிவாய குழந்தாய். அமைதியாக அமர்ந்து, ஆழ்ந்த மூச்சு எடுத்து, மனதார சிவபெருமானின் இந்தப் புனிதக் கதையைக் கேள்.",
    auntyBlessing:
      "ஹர ஹர மகாதேவா. எம்பெருமான் ஈசனின் அமைதியும் அருளும் உன்னோடும் உன் குடும்பத்தோடும் என்றும் நிலைத்திருக்கட்டும்.",
    preferredVoiceHints: ["pallavi", "valluvar", "google தமிழ்", "female", "natural"],
  },
};

export const LANGUAGE_LIST: LanguageMeta[] = [
  LANGUAGES.en,
  LANGUAGES.hi,
  LANGUAGES.mr,
  LANGUAGES.gu,
  LANGUAGES.bn,
  LANGUAGES.ta,
];
