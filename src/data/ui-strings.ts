import { LanguageCode } from "@/types/katha";

export interface UIStrings {
  appTitle: string;
  appSubtitle: string;
  navHome: string;
  navKatha: string;
  navAccount: string;
  navAdmin: string;
  heroBadge: string;
  heroHeading: string;
  heroDescription: string;
  startListening: string;
  exploreChapters: string;
  unlockAllKathasCta: string;
  auntyVoiceBannerTitle: string;
  auntyVoiceBannerDesc: string;
  chaptersHeading: string;
  chaptersSubheading: string;
  chapterLabel: string;
  readAndListen: string;
  lockedBadge: string;
  freeBadge: string;
  unlockedBadge: string;
  unlockToRead: string;
  minutesRead: string;
  searchPlaceholder: string;
  allChapters: string;
  auntyPlayerTitle: string;
  auntyReadingStatus: string;
  auntyPausedStatus: string;
  auntyReadyStatus: string;
  playStory: string;
  pauseStory: string;
  resumeStory: string;
  stopStory: string;
  prevParagraph: string;
  nextParagraph: string;
  voiceSpeed: string;
  slowPeaceful: string;
  normalPace: string;
  tanpuraAmbience: string;
  templeBell: string;
  sleepTimer: string;
  off: string;
  voiceSelectLabel: string;
  testAuntyVoice: string;
  autoFollowScroll: string;
  keyLessonsTitle: string;
  sacredMantraTitle: string;
  referencesTitle: string;
  visualDarshanTitle: string;
  previousChapter: string;
  nextChapter: string;
  backToAllChapters: string;
  lockedTitle: string;
  lockedDesc: string;
  lockedNotice: string;
  loginRequiredTitle: string;
  loginRequiredDesc: string;
  pay11Title: string;
  pay11Desc: string;
  qrRefLabel: string;
  openUpiApp: string;
  submitProofTitle: string;
  utrLabel: string;
  smsLabel: string;
  submitProofBtn: string;
  pendingTitle: string;
  pendingDesc: string;
  footerBlessing: string;
  footerNote: string;
  noSpeechSupportNote: string;
  languageLabel: string;
}

export const UI_STRINGS: Record<LanguageCode, UIStrings> = {
  en: {
    appTitle: "Shiv Katha Sangrah",
    appSubtitle: "Sacred Stories & Peaceful Aunty Narration",
    navHome: "Sanctuary",
    navKatha: "20 Kathas",
    navAccount: "Account / Unlock",
    navAdmin: "Verify GPay",
    heroBadge: "Om Namah Shivaya • Kathas 1–5 Free • Full Access ₹11",
    heroHeading: "The Complete Katha of Lord Shiva",
    heroDescription:
      "Listen to all 20 timeless stories of Mahadeva across 6 languages, gently narrated in a warm, peaceful Aunty voice with ambient tanpura. First 5 Kathas are completely free — unlock all 20 forever for ₹11.",
    startListening: "Listen to Free Katha 1",
    exploreChapters: "Browse All 20 Kathas",
    unlockAllKathasCta: "Unlock All 20 (₹11)",
    auntyVoiceBannerTitle: "Peaceful Aunty Narration & Temple Ambience",
    auntyVoiceBannerDesc:
      "Shanta Maasi reads each unlocked chapter slowly with soothing breath pauses, gentle tanpura drone, and sleep timer.",
    chaptersHeading: "Twenty Sacred Chapters of Mahadeva",
    chaptersSubheading:
      "Kathas 1–5 are free for everyone. Kathas 6–20 unlock permanently after a ₹11 GPay verification.",
    chapterLabel: "Katha",
    readAndListen: "Read & Listen",
    lockedBadge: "Locked • ₹11",
    freeBadge: "Free",
    unlockedBadge: "Unlocked",
    unlockToRead: "Unlock to Read & Listen",
    minutesRead: "min",
    searchPlaceholder: "Search kathas (e.g. Kailash, Parvati, Ganesha, Jyotirlinga)...",
    allChapters: "All 20 Kathas",
    auntyPlayerTitle: "Aunty's Peaceful Voice",
    auntyReadingStatus: "Narrating peacefully...",
    auntyPausedStatus: "Paused — breathe gently",
    auntyReadyStatus: "Ready to narrate",
    playStory: "Play Katha",
    pauseStory: "Pause",
    resumeStory: "Resume",
    stopStory: "Stop",
    prevParagraph: "Previous",
    nextParagraph: "Next",
    voiceSpeed: "Pace",
    slowPeaceful: "Very Calm",
    normalPace: "Gentle",
    tanpuraAmbience: "Tanpura Drone",
    templeBell: "Temple Bell",
    sleepTimer: "Sleep Timer",
    off: "Off",
    voiceSelectLabel: "Voice",
    testAuntyVoice: "Hear Greeting",
    autoFollowScroll: "Auto-scroll",
    keyLessonsTitle: "Heart Takeaways",
    sacredMantraTitle: "Sacred Mantra",
    referencesTitle: "Traditional & Scholarly Sources",
    visualDarshanTitle: "Sacred Artwork",
    previousChapter: "Previous Katha",
    nextChapter: "Next Katha",
    backToAllChapters: "All 20 Kathas",
    lockedTitle: "This Katha is Locked",
    lockedDesc:
      "Kathas 1 to 5 are free. To read and hear Shanta Maasi narrate Kathas 6 to 20, sign in and pay ₹11 via your account's personal GPay QR.",
    lockedNotice: "Story text and Aunty narration stay locked until ₹11 payment is verified.",
    loginRequiredTitle: "Sign In or Create Your Account",
    loginRequiredDesc:
      "Each account receives its own unique GPay QR reference code so your ₹11 payment can be verified accurately.",
    pay11Title: "Pay ₹11 via Personal GPay / UPI QR",
    pay11Desc:
      "Scan this unique QR linked to your account using Google Pay, PhonePe, or Paytm, then submit your 12-digit UTR or confirmation SMS.",
    qrRefLabel: "Your Account QR Ref",
    openUpiApp: "Pay ₹11 in GPay / UPI App",
    submitProofTitle: "Submit GPay Payment Confirmation",
    utrLabel: "12-digit UPI Ref / UTR Number",
    smsLabel: "Or Paste GPay / Bank Confirmation Message",
    submitProofBtn: "Submit for Verification",
    pendingTitle: "Verification Pending",
    pendingDesc:
      "Your ₹11 payment submission has been received. Once verified against the incoming GPay message, Kathas 6–20 will unlock immediately.",
    footerBlessing: "Om Namah Shivaya • May peace dwell in every heart",
    footerNote:
      "Crafted with devotion across English, Hindi, Marathi, Gujarati, Bengali, and Tamil.",
    noSpeechSupportNote:
      "Your browser will highlight each paragraph peacefully as you read along with tanpura ambience.",
    languageLabel: "Language",
  },
  hi: {
    appTitle: "शिव कथा संग्रह",
    appSubtitle: "पावन कथाएँ एवं मौसी की शांत आवाज़",
    navHome: "शिवालय",
    navKatha: "२० कथाएँ",
    navAccount: "खाता / अनलॉक",
    navAdmin: "GPay सत्यापन",
    heroBadge: "ॐ नमः शिवाय • कथा १–५ निःशुल्क • पूर्ण प्रवेश ₹11",
    heroHeading: "भगवान शिव की संपूर्ण पावन कथा",
    heroDescription:
      "६ भाषाओं में महादेव की सभी २० अमर कथाएँ शांता मौसी की शांत आवाज़ में सुनें। पहली ५ कथाएँ बिल्कुल निःशुल्क हैं — शेष सभी कथाएँ मात्र ₹11 में अनलॉक करें।",
    startListening: "निःशुल्क कथा १ सुनें",
    exploreChapters: "सभी २० कथाएँ देखें",
    unlockAllKathasCta: "सभी २० अनलॉक करें (₹11)",
    auntyVoiceBannerTitle: "शांता मौसी की शांत आवाज़ और मंदिर वातावरण",
    auntyVoiceBannerDesc:
      "शांता मौसी हर अनलॉक अध्याय को धीरे-धीरे, मधुर विराम और तानपुरा की शांत धुन के साथ सुनाती हैं।",
    chaptersHeading: "महादेव के बीस पावन अध्याय",
    chaptersSubheading:
      "कथा १–५ सभी के लिए निःशुल्क हैं। कथा ६–२० ₹11 के GPay सत्यापन के बाद खुलती हैं।",
    chapterLabel: "कथा",
    readAndListen: "पढ़ें और सुनें",
    lockedBadge: "लॉक • ₹11",
    freeBadge: "निःशुल्क",
    unlockedBadge: "अनलॉक",
    unlockToRead: "पढ़ने व सुनने के लिए अनलॉक करें",
    minutesRead: "मिनट",
    searchPlaceholder: "कथा खोजें (जैसे कैलाश, पार्वती, गणेश, ज्योतिर्लिंग)...",
    allChapters: "सभी २० कथाएँ",
    auntyPlayerTitle: "मौसी की शांत वाणी",
    auntyReadingStatus: "प्रेम से कथा सुना रही हैं...",
    auntyPausedStatus: "रुकी हुई — शांत श्वास लें",
    auntyReadyStatus: "कथा सुनाने के लिए तैयार",
    playStory: "कथा सुनें",
    pauseStory: "रोकें",
    resumeStory: "जारी रखें",
    stopStory: "बंद करें",
    prevParagraph: "पिछला",
    nextParagraph: "अगला",
    voiceSpeed: "गति",
    slowPeaceful: "अति शांत",
    normalPace: "सहज",
    tanpuraAmbience: "तानपुरा धुन",
    templeBell: "मंदिर घंटी",
    sleepTimer: "स्लीप टाइमर",
    off: "बंद",
    voiceSelectLabel: "आवाज़",
    testAuntyVoice: "आशीर्वाद सुनें",
    autoFollowScroll: "स्वतः स्क्रॉल",
    keyLessonsTitle: "कथा का सार",
    sacredMantraTitle: "पावन मंत्र",
    referencesTitle: "शास्त्र एवं संदर्भ ग्रंथ",
    visualDarshanTitle: "दिव्य दर्शन",
    previousChapter: "पिछली कथा",
    nextChapter: "अगली कथा",
    backToAllChapters: "सभी २० कथाएँ",
    lockedTitle: "यह कथा अभी लॉक है",
    lockedDesc:
      "कथा १ से ५ निःशुल्क हैं। कथा ६ से २० को पढ़ने और शांता मौसी से सुनने के लिए लॉगिन करके ₹11 का GPay भुगतान करें।",
    lockedNotice: "₹11 सत्यापन होने तक इस कथा का पाठ और आवाज़ लॉक रहेगी।",
    loginRequiredTitle: "लॉगिन करें या नया खाता बनाएँ",
    loginRequiredDesc:
      "हर खाते को एक अलग GPay QR संदर्भ कोड मिलता है ताकि आपका ₹11 भुगतान सही से सत्यापित हो सके।",
    pay11Title: "व्यक्तिगत GPay / UPI QR से ₹11 भेजें",
    pay11Desc:
      "अपने खाते का यह QR कोड Google Pay, PhonePe या Paytm से स्कैन करें, फिर १२ अंकों का UTR या पुष्टि संदेश दर्ज करें।",
    qrRefLabel: "आपके खाते का QR कोड संदर्भ",
    openUpiApp: "GPay / UPI ऐप में ₹11 भेजें",
    submitProofTitle: "GPay भुगतान विवरण जमा करें",
    utrLabel: "१२ अंकों का UPI Ref / UTR नंबर",
    smsLabel: "या GPay / बैंक संदेश पेस्ट करें",
    submitProofBtn: "सत्यापन के लिए भेजें",
    pendingTitle: "सत्यापन प्रक्रिया में है",
    pendingDesc:
      "आपका ₹11 भुगतान विवरण प्राप्त हो गया है। प्राप्त GPay संदेश से मिलान होते ही कथा ६–२० तुरंत खुल जाएँगी।",
    footerBlessing: "ॐ नमः शिवाय • हर हृदय में शांति का वास हो",
    footerNote:
      "अंग्रेज़ी, हिन्दी, मराठी, गुजराती, बंगाली और तमिल में भक्तिपूर्वक निर्मित।",
    noSpeechSupportNote:
      "आपका ब्राउज़र तानपुरा ध्वनि के साथ प्रत्येक अनुच्छेद को क्रमशः प्रकाशित करेगा।",
    languageLabel: "भाषा",
  },
  mr: {
    appTitle: "शिव कथा संग्रह",
    appSubtitle: "पवित्र कथा आणि मावशींचा शांत आवाज",
    navHome: "शिवालय",
    navKatha: "२० कथा",
    navAccount: "खाते / अनलॉक",
    navAdmin: "GPay पडताळणी",
    heroBadge: "ॐ नमः शिवाय • कथा १–५ मोफत • पूर्ण प्रवेश ₹11",
    heroHeading: "भगवान शंकराची संपूर्ण पवित्र कथा",
    heroDescription:
      "६ भाषांमध्ये महादेवाच्या सर्व २० अमर कथा शांता मावशींच्या शांत आवाजात ऐका. पहिल्या ५ कथा मोफत आहेत — सर्व २० कथा ₹11 मध्ये कायमच्या अनलॉक करा.",
    startListening: "मोफत कथा १ ऐका",
    exploreChapters: "सर्व २० कथा पहा",
    unlockAllKathasCta: "सर्व २० अनलॉक करा (₹11)",
    auntyVoiceBannerTitle: "शांता मावशींचे शांत कथन आणि मंदिर वातावरण",
    auntyVoiceBannerDesc:
      "शांता मावशी प्रत्येक अनलॉक कथा सावकाश, शांत विराम आणि तानपुऱ्याच्या गोड सुरांसह वाचून दाखवतात.",
    chaptersHeading: "महादेवाचे वीस पवित्र अध्याय",
    chaptersSubheading:
      "कथा १–५ सर्वांसाठी मोफत आहेत. कथा ६–२० ₹11 GPay पडताळणीनंतर उघडतील.",
    chapterLabel: "कथा",
    readAndListen: "वाचा आणि ऐका",
    lockedBadge: "लॉक • ₹11",
    freeBadge: "मोफत",
    unlockedBadge: "अनलॉक",
    unlockToRead: "वाचण्यासाठी व ऐकण्यासाठी अनलॉक करा",
    minutesRead: "मिनिटे",
    searchPlaceholder: "कथा शोधा (उदा. कैलास, पार्वती, गणेश, ज्योतिर्लिंग)...",
    allChapters: "सर्व २० कथा",
    auntyPlayerTitle: "मावशींचा शांत आवाज",
    auntyReadingStatus: "प्रेमाने कथा सांगत आहेत...",
    auntyPausedStatus: "थांबलेले — शांत श्वास घ्या",
    auntyReadyStatus: "कथा सांगण्यासाठी सज्ज",
    playStory: "कथा ऐका",
    pauseStory: "थांबवा",
    resumeStory: "पुढे ऐका",
    stopStory: "बंद करा",
    prevParagraph: "मागील",
    nextParagraph: "पुढील",
    voiceSpeed: "गती",
    slowPeaceful: "अति शांत",
    normalPace: "संथ",
    tanpuraAmbience: "तानपुरा नाद",
    templeBell: "मंदिर घंटा",
    sleepTimer: "स्लीप टाइमर",
    off: "बंद",
    voiceSelectLabel: "आवाज",
    testAuntyVoice: "आशीर्वाद ऐका",
    autoFollowScroll: "स्वयं स्क्रोल",
    keyLessonsTitle: "कथेचे सार",
    sacredMantraTitle: "पवित्र मंत्र",
    referencesTitle: "ग्रंथ आणि संदर्भ",
    visualDarshanTitle: "दिव्य दर्शन",
    previousChapter: "मागील कथा",
    nextChapter: "पुढील कथा",
    backToAllChapters: "सर्व २० कथा",
    lockedTitle: "ही कथा लॉक आहे",
    lockedDesc:
      "कथा १ ते ५ मोफत आहेत. कथा ६ ते २० वाचण्यासाठी व मावशींच्या आवाजात ऐकण्यासाठी लॉगिन करून ₹11 GPay भरा.",
    lockedNotice: "₹11 पडताळणी होईपर्यंत कथा मजकूर व आवाज लॉक राहील.",
    loginRequiredTitle: "लॉगिन करा किंवा नवीन खाते उघडा",
    loginRequiredDesc:
      "प्रत्येक खात्याला स्वतंत्र GPay QR संदर्भ कोड मिळतो जेणेकरून तुमचे ₹11 पेमेंट अचूक पडताळता येईल.",
    pay11Title: "वैयक्तिक GPay / UPI QR द्वारे ₹11 भरा",
    pay11Desc:
      "हा QR कोड Google Pay, PhonePe किंवा Paytm ने स्कॅन करा आणि १२ अंकी UTR किंवा संदेश नोंदवा.",
    qrRefLabel: "तुमचा खाते QR संदर्भ",
    openUpiApp: "GPay / UPI अॅपमधून ₹11 भरा",
    submitProofTitle: "GPay पेमेंट तपशील सबमिट करा",
    utrLabel: "१२ अंकी UPI Ref / UTR क्रमांक",
    smsLabel: "किंवा GPay / बँक संदेश पेस्ट करा",
    submitProofBtn: "पडताळणीसाठी पाठवा",
    pendingTitle: "पडताळणी प्रलंबित आहे",
    pendingDesc:
      "तुमची ₹11 पेमेंट माहिती मिळाली आहे. GPay संदेशाशी जुळताच कथा ६–२० लगेच अनलॉक होतील.",
    footerBlessing: "ॐ नमः शिवाय • प्रत्येक मनात शांती नांदो",
    footerNote:
      "इंग्रजी, हिंदी, मराठी, गुजराती, बंगाली आणि तमिळमध्ये भक्तीभावाने निर्मित.",
    noSpeechSupportNote:
      "तुमचा ब्राउझर तानपुरा नादासह प्रत्येक परिच्छेद क्रमाने हायलाइट करेल.",
    languageLabel: "भाषा",
  },
  gu: {
    appTitle: "શિવ કથા સંગ્રહ",
    appSubtitle: "પવિત્ર કથાઓ અને માસીનો શાંત અવાજ",
    navHome: "શિવાલય",
    navKatha: "૨૦ કથાઓ",
    navAccount: "ખાતું / અનલોક",
    navAdmin: "GPay ચકાસણી",
    heroBadge: "ૐ નમઃ શિવાય • કથા ૧–૫ મફત • સંપૂર્ણ પ્રવેશ ₹11",
    heroHeading: "ભગવાન શિવની સંપૂર્ણ પવિત્ર કથા",
    heroDescription:
      "૬ ભાષાઓમાં મહાદેવની તમામ ૨૦ અમર કથાઓ શાંતા માસીના શાંત અવાજમાં સાંભળો. પ્રથમ ૫ કથાઓ મફત છે — બાકીની બધી ₹11 માં અનલોક કરો.",
    startListening: "મફત કથા ૧ સાંભળો",
    exploreChapters: "બધી ૨૦ કથાઓ જુઓ",
    unlockAllKathasCta: "બધી ૨૦ અનલોક કરો (₹11)",
    auntyVoiceBannerTitle: "શાંતા માસીનો શાંત અવાજ અને મંદિર વાતાવરણ",
    auntyVoiceBannerDesc:
      "શાંતા માસી દરેક અનલોક અધ્યાયને ધીમેથી, મધુર વિરામ અને તાનપુરાના શાંત સૂર સાથે સંભળાવે છે.",
    chaptersHeading: "મહાદેવના વીસ પવિત્ર અધ્યાય",
    chaptersSubheading:
      "કથા ૧–૫ સૌ માટે મફત છે. કથા ૬–૨૦ ₹11 ની GPay ચકાસણી પછી ખૂલશે.",
    chapterLabel: "કથા",
    readAndListen: "વાંચો અને સાંભળો",
    lockedBadge: "લોક • ₹11",
    freeBadge: "મફત",
    unlockedBadge: "અનલોક",
    unlockToRead: "વાંચવા અને સાંભળવા અનલોક કરો",
    minutesRead: "મિનિટ",
    searchPlaceholder: "કથા શોધો (દા.ત. કૈલાસ, પાર્વતી, ગણેશ, જ્યોતિર્લિંગ)...",
    allChapters: "બધી ૨૦ કથાઓ",
    auntyPlayerTitle: "માસીનો શાંત અવાજ",
    auntyReadingStatus: "પ્રેમથી કથા સંભળાવી રહ્યા છે...",
    auntyPausedStatus: "થોભેલું — શાંત શ્વાસ લો",
    auntyReadyStatus: "કથા સંભળાવવા માટે તૈયાર",
    playStory: "કથા સાંભળો",
    pauseStory: "રોકો",
    resumeStory: "આગળ સાંભળો",
    stopStory: "બંધ કરો",
    prevParagraph: "પાછળ",
    nextParagraph: "આગળ",
    voiceSpeed: "ગતિ",
    slowPeaceful: "અતિ શાંત",
    normalPace: "ધીમું",
    tanpuraAmbience: "તાનપુરા સૂર",
    templeBell: "મંદિર ઘંટ",
    sleepTimer: "સ્લીપ ટાઇમર",
    off: "બંધ",
    voiceSelectLabel: "અવાજ",
    testAuntyVoice: "આશીર્વાદ સાંભળો",
    autoFollowScroll: "ઓટો સ્ક્રોલ",
    keyLessonsTitle: "કથાનો સાર",
    sacredMantraTitle: "પવિત્ર મંત્ર",
    referencesTitle: "શાસ્ત્ર અને સંદર્ભ",
    visualDarshanTitle: "દિવ્ય દર્શન",
    previousChapter: "પાછલી કથા",
    nextChapter: "આગળની કથા",
    backToAllChapters: "બધી ૨૦ કથાઓ",
    lockedTitle: "આ કથા લોક છે",
    lockedDesc:
      "કથા ૧ થી ૫ મફત છે. કથા ૬ થી ૨૦ વાંચવા અને માસીના અવાજમાં સાંભળવા લોગિન કરીને ₹11 GPay ચૂકવો.",
    lockedNotice: "₹11 ચકાસણી થાય ત્યાં સુધી કથા અને અવાજ લોક રહેશે.",
    loginRequiredTitle: "લોગિન કરો અથવા નવું ખાતું બનાવો",
    loginRequiredDesc:
      "દરેક ખાતાને પોતાનો અલગ GPay QR સંદર્ભ કોડ મળે છે જેથી ₹11 ની ચકાસણી ચોક્કસ થઈ શકે.",
    pay11Title: "વ્યક્તિગત GPay / UPI QR થી ₹11 ચૂકવો",
    pay11Desc:
      "તમારા ખાતાનો આ QR કોડ Google Pay, PhonePe કે Paytm થી સ્કેન કરો અને ૧૨ અંકનો UTR અથવા સંદેશ દાખલ કરો.",
    qrRefLabel: "તમારા ખાતાનો QR સંદર્ભ",
    openUpiApp: "GPay / UPI એપમાં ₹11 ચૂકવો",
    submitProofTitle: "GPay ચુકવણીની વિગત મોકલો",
    utrLabel: "૧૨ અંકનો UPI Ref / UTR નંબર",
    smsLabel: "અથવા GPay / બેંક સંદેશ પેસ્ટ કરો",
    submitProofBtn: "ચકાસણી માટે મોકલો",
    pendingTitle: "ચકાસણી બાકી છે",
    pendingDesc:
      "તમારી ₹11 ચુકવણીની વિગત મળી ગઈ છે. GPay સંદેશ સાથે મેળ ખાતા જ કથા ૬–૨૦ અનલોક થશે.",
    footerBlessing: "ૐ નમઃ શિવાય • દરેક હૃદયમાં શાંતિનો વાસ થાય",
    footerNote:
      "અંગ્રેજી, હિન્દી, મરાઠી, ગુજરાતી, બંગાળી અને તમિળમાં ભક્તિભાવથી નિર્મિત.",
    noSpeechSupportNote:
      "તમારું બ્રાઉઝર તાનપુરા સૂર સાથે દરેક ફકરાને ક્રમશઃ પ્રકાશિત કરશે.",
    languageLabel: "ભાષા",
  },
  bn: {
    appTitle: "শিব কথা সংগ্রহ",
    appSubtitle: "পবিত্র কথা ও মাসির শান্ত কণ্ঠ",
    navHome: "শিবালয়",
    navKatha: "২০টি কথা",
    navAccount: "অ্যাকাউন্ট / আনলক",
    navAdmin: "GPay যাচাই",
    heroBadge: "ওঁ নমঃ শিবায় • কথা ১–৫ বিনামূল্যে • সম্পূর্ণ অ্যাক্সেস ₹11",
    heroHeading: "ভগবান শিবের সম্পূর্ণ পবিত্র কথা",
    heroDescription:
      "৬টি ভাষায় মহাদেবের ২০টি অমর কাহিনী শান্তা মাসির শান্ত কণ্ঠে শুনুন। প্রথম ৫টি কথা সম্পূর্ণ বিনামূল্যে — বাকি সব কথা মাত্র ₹11-এ আনলক করুন।",
    startListening: "বিনামূল্যে কথা ১ শুনুন",
    exploreChapters: "সব ২০টি কথা দেখুন",
    unlockAllKathasCta: "সব ২০টি আনলক করুন (₹11)",
    auntyVoiceBannerTitle: "শান্তা মাসির শান্ত কণ্ঠ ও মন্দিরের আবহ",
    auntyVoiceBannerDesc:
      "শান্তা মাসি প্রতিটি আনলক অধ্যায় ধীরে ধীরে, মধুর বিরতি এবং তানপুরার শান্ত সুরের সাথে পাঠ করেন।",
    chaptersHeading: "মহাদেবের কুড়িটি পবিত্র অধ্যায়",
    chaptersSubheading:
      "কথা ১–৫ সবার জন্য বিনামূল্যে। কথা ৬–২০ ₹11 GPay যাচাইয়ের পর খুলবে।",
    chapterLabel: "কথা",
    readAndListen: "পড়ুন ও শুনুন",
    lockedBadge: "লক • ₹11",
    freeBadge: "বিনামূল্যে",
    unlockedBadge: "আনলক",
    unlockToRead: "পড়তে ও শুনতে আনলক করুন",
    minutesRead: "মিনিট",
    searchPlaceholder: "কথা খুঁজুন (যেমন কৈলাস, পার্বতী, গণেশ, জ্যোতির্লিঙ্গ)...",
    allChapters: "সব ২০টি কথা",
    auntyPlayerTitle: "মাসির শান্ত কণ্ঠ",
    auntyReadingStatus: "স্নেহভরে কথা বলছেন...",
    auntyPausedStatus: "বিরতি — শান্তভাবে শ্বাস নিন",
    auntyReadyStatus: "কথা পাঠের জন্য প্রস্তুত",
    playStory: "কথা শুনুন",
    pauseStory: "থামান",
    resumeStory: "আবার শুনুন",
    stopStory: "বন্ধ করুন",
    prevParagraph: "পূর্ববর্তী",
    nextParagraph: "পরবর্তী",
    voiceSpeed: "গতি",
    slowPeaceful: "অতি শান্ত",
    normalPace: "ধীর",
    tanpuraAmbience: "তানপুরা সুর",
    templeBell: "মন্দিরের ঘণ্টা",
    sleepTimer: "স্লিপ টাইমার",
    off: "বন্ধ",
    voiceSelectLabel: "কণ্ঠস্বর",
    testAuntyVoice: "আশীর্বাদ শুনুন",
    autoFollowScroll: "স্বয়ংক্রিয় স্ক্রল",
    keyLessonsTitle: "কথার মূল শিক্ষা",
    sacredMantraTitle: "পবিত্র মন্ত্র",
    referencesTitle: "শাস্ত্র ও তথ্যসূত্র",
    visualDarshanTitle: "দিব্য দর্শন",
    previousChapter: "আগের কথা",
    nextChapter: "পরের কথা",
    backToAllChapters: "সব ২০টি কথা",
    lockedTitle: "এই কথাটি লক করা আছে",
    lockedDesc:
      "কথা ১ থেকে ৫ বিনামূল্যে। কথা ৬ থেকে ২০ পড়তে এবং মাসির কণ্ঠে শুনতে লগইন করে ₹11 GPay পেমেন্ট করুন।",
    lockedNotice: "₹11 পেমেন্ট যাচাই না হওয়া পর্যন্ত লেখা এবং কণ্ঠস্বর লক থাকবে।",
    loginRequiredTitle: "লগইন করুন বা নতুন অ্যাকাউন্ট খুলুন",
    loginRequiredDesc:
      "প্রতিটি অ্যাকাউন্টের জন্য আলাদা GPay QR রেফারেন্স কোড থাকে যাতে আপনার ₹11 পেমেন্ট সঠিকভাবে যাচাই করা যায়।",
    pay11Title: "ব্যক্তিগত GPay / UPI QR-এ ₹11 পেমেন্ট করুন",
    pay11Desc:
      "আপনার অ্যাকাউন্টের এই QR কোড Google Pay, PhonePe বা Paytm দিয়ে স্ক্যান করুন এবং ১২ সংখ্যার UTR বা মেসেজ দিন।",
    qrRefLabel: "আপনার অ্যাকাউন্ট QR রেফারেন্স",
    openUpiApp: "GPay / UPI অ্যাপে ₹11 পাঠান",
    submitProofTitle: "GPay পেমেন্টের প্রমাণ জমা দিন",
    utrLabel: "১২ সংখ্যার UPI Ref / UTR নম্বর",
    smsLabel: "অথবা GPay / ব্যাংক মেসেজ পেস্ট করুন",
    submitProofBtn: "যাচাইয়ের জন্য পাঠান",
    pendingTitle: "যাচাই অপেক্ষমাণ",
    pendingDesc:
      "আপনার ₹11 পেমেন্ট তথ্য পাওয়া গেছে। প্রাপ্ত GPay মেসেজের সাথে মিললেই কথা ৬–২০ আনলক হয়ে যাবে।",
    footerBlessing: "ওঁ নমঃ শিবায় • প্রতিটি হৃদয়ে শান্তি বিরাজ করুক",
    footerNote:
      "ইংরেজি, হিন্দি, মারাঠি, গুজরাটি, বাংলা ও তামিল ভাষায় ভক্তিভরে নির্মিত।",
    noSpeechSupportNote:
      "আপনার ব্রাউজার তানপুরার সুরের সাথে প্রতিটি অনুচ্ছেদ হাইলাইট করে দেখাবে।",
    languageLabel: "ভাষা",
  },
  ta: {
    appTitle: "சிவ கதா சங்கிரகம்",
    appSubtitle: "புனித கதைகள் & அத்தையின் அமைதியான குரல்",
    navHome: "ஆலயம்",
    navKatha: "20 கதைகள்",
    navAccount: "கணக்கு / திற",
    navAdmin: "GPay சரிபார்ப்பு",
    heroBadge: "ஓம் நமசிவாய • கதை 1–5 இலவசம் • முழு அணுகல் ₹11",
    heroHeading: "சிவபெருமானின் முழுமையான புனித கதை",
    heroDescription:
      "6 மொழிகளில் மகாதேவனின் 20 அழியாத கதைகளையும் சாந்தா அத்தையின் அமைதியான குரலில் கேளுங்கள். முதல் 5 கதைகள் இலவசம் — மீதமுள்ள அனைத்தையும் ₹11 செலுத்தி திறக்கவும்.",
    startListening: "இலவச கதை 1 கேளுங்கள்",
    exploreChapters: "அனைத்து 20 கதைகள்",
    unlockAllKathasCta: "அனைத்து 20 திறக்கவும் (₹11)",
    auntyVoiceBannerTitle: "சாந்தா அத்தையின் அமைதியான குரல் & ஆலய சூழல்",
    auntyVoiceBannerDesc:
      "சாந்தா அத்தை திறக்கப்பட்ட ஒவ்வொரு அத்தியாயத்தையும் மெதுவாக, தம்புரா நாதத்துடன் வாசிக்கிறார்.",
    chaptersHeading: "மகாதேவனின் இருபது புனித அத்தியாயங்கள்",
    chaptersSubheading:
      "கதை 1–5 அனைவருக்கும் இலவசம். கதை 6–20 ₹11 GPay சரிபார்ப்பிற்குப் பிறகு திறக்கும்.",
    chapterLabel: "கதை",
    readAndListen: "படித்துக் கேளுங்கள்",
    lockedBadge: "பூட்டப்பட்டது • ₹11",
    freeBadge: "இலவசம்",
    unlockedBadge: "திறக்கப்பட்டது",
    unlockToRead: "படிக்கவும் கேட்கவும் திறக்கவும்",
    minutesRead: "நிமிடம்",
    searchPlaceholder: "கதையைத் தேடுங்கள் (எ.கா. கைலாயம், பார்வதி, விநாயகர்)...",
    allChapters: "அனைத்து 20 கதைகள்",
    auntyPlayerTitle: "அத்தையின் அமைதியான குரல்",
    auntyReadingStatus: "அன்புடன் கதை வாசிக்கிறார்...",
    auntyPausedStatus: "நிறுத்தப்பட்டது — அமைதியாக மூச்சு விடுங்கள்",
    auntyReadyStatus: "கதை சொல்லத் தயார்",
    playStory: "கதை கேளுங்கள்",
    pauseStory: "நிறுத்து",
    resumeStory: "தொடர்",
    stopStory: "நிறுத்தவும்",
    prevParagraph: "முந்தைய",
    nextParagraph: "அடுத்த",
    voiceSpeed: "வேகம்",
    slowPeaceful: "மிக அமைதி",
    normalPace: "மெதுவான",
    tanpuraAmbience: "தம்புரா நாதம்",
    templeBell: "ஆலய மணி",
    sleepTimer: "உறக்க நேரம்",
    off: "இல்லை",
    voiceSelectLabel: "குரல்",
    testAuntyVoice: "வாழ்த்து கேளுங்கள்",
    autoFollowScroll: "தானியங்கி நகர்வு",
    keyLessonsTitle: "முக்கியப் பாடங்கள்",
    sacredMantraTitle: "புனித மந்திரம்",
    referencesTitle: "நூல்கள் மற்றும் சான்றுகள்",
    visualDarshanTitle: "தெய்வீக தரிசனம்",
    previousChapter: "முந்தைய கதை",
    nextChapter: "அடுத்த கதை",
    backToAllChapters: "அனைத்து 20 கதைகள்",
    lockedTitle: "இந்தக் கதை பூட்டப்பட்டுள்ளது",
    lockedDesc:
      "கதை 1 முதல் 5 வரை இலவசம். கதை 6 முதல் 20 வரை படிக்கவும் சாந்தா அத்தையின் குரலில் கேட்கவும் உள்நுழைந்து ₹11 GPay செலுத்தவும்.",
    lockedNotice: "₹11 கட்டணம் சரிபார்க்கப்படும் வரை கதையும் குரலும் பூட்டப்பட்டிருக்கும்.",
    loginRequiredTitle: "உள்நுழையவும் அல்லது புதிய கணக்கு தொடங்கவும்",
    loginRequiredDesc:
      "ஒவ்வொரு கணக்கிற்கும் தனி GPay QR குறியீடு வழங்கப்படும், இதனால் உங்கள் ₹11 கட்டணம் துல்லியமாக சரிபார்க்கப்படும்.",
    pay11Title: "தனிப்பட்ட GPay / UPI QR மூலம் ₹11 செலுத்தவும்",
    pay11Desc:
      "உங்கள் கணக்கிற்கான இந்த QR குறியீட்டை Google Pay, PhonePe அல்லது Paytm மூலம் ஸ்கேன் செய்து 12 இலக்க UTR அல்லது உறுதிப்படுத்தல் செய்தியை உள்ளிடவும்.",
    qrRefLabel: "உங்கள் கணக்கு QR குறியீடு",
    openUpiApp: "GPay / UPI செயலியில் ₹11 செலுத்தவும்",
    submitProofTitle: "GPay கட்டண விவரத்தை சமர்ப்பிக்கவும்",
    utrLabel: "12 இலக்க UPI Ref / UTR எண்",
    smsLabel: "அல்லது GPay / வங்கி செய்தியை ஒட்டவும்",
    submitProofBtn: "சரிபார்ப்பிற்கு அனுப்பவும்",
    pendingTitle: "சரிபார்ப்பு நிலுவையில் உள்ளது",
    pendingDesc:
      "உங்கள் ₹11 கட்டண விவரம் பெறப்பட்டது. வந்த GPay செய்தியுடன் பொருந்தியதும் கதை 6–20 உடனே திறக்கப்படும்.",
    footerBlessing: "ஓம் நமசிவாய • ஒவ்வொரு இதயத்திலும் அமைதி நிலவட்டும்",
    footerNote:
      "ஆங்கிலம், இந்தி, மராத்தி, குஜராத்தி, வங்காளம் மற்றும் தமிழில் பக்தியுடன் உருவாக்கப்பட்டது.",
    noSpeechSupportNote:
      "உங்கள் உலாவி தம்புரா இசையுடன் ஒவ்வொரு பத்தியையும் வரிசையாக ஒளிரச் செய்யும்.",
    languageLabel: "மொழி",
  },
};
