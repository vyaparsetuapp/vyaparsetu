import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../firebase";

export const LANGUAGES = [
  { code: "en", label: "English", native: "English", dir: "ltr" },
  { code: "hi", label: "Hindi", native: "हिन्दी", dir: "ltr" },
  { code: "mr", label: "Marathi", native: "मराठी", dir: "ltr" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ", dir: "ltr" },
  { code: "ta", label: "Tamil", native: "தமிழ்", dir: "ltr" },
  { code: "te", label: "Telugu", native: "తెలుగు", dir: "ltr" },
  { code: "gu", label: "Gujarati", native: "ગુજરાતી", dir: "ltr" },
  { code: "pa", label: "Punjabi", native: "ਪੰਜਾਬੀ", dir: "ltr" },
  { code: "ml", label: "Malayalam", native: "മലയാളം", dir: "ltr" },
  { code: "bn", label: "Bengali", native: "বাংলা", dir: "ltr" },
  { code: "or", label: "Odia", native: "ଓଡ଼ିଆ", dir: "ltr" },
  { code: "bho", label: "Bhojpuri", native: "भोजपुरी", dir: "ltr" },
  { code: "ur", label: "Urdu", native: "اردو", dir: "rtl" },
  { code: "ar", label: "Arabic", native: "العربية", dir: "rtl" },
];

const DICTIONARY = {
  en: {
    brandName: "VyaparSetu",
    tagline: "Your Business. Your Language. Your Control.",
    navHome: "Home",
    navFeatures: "Features",
    navPricing: "Pricing",
    navAbout: "About",
    navContact: "Contact",
    navLogin: "Login",
    navOpenShop: "Open Shop",
    navLanguage: "Language",
    heroStatus: "Made for Indian Businesses",
    heroTitle: "Run your daily shop work without confusion.",
    heroSub: "Make bills, track pending money, count stock, and know your daily profit in your own language.",
    heroStart: "Start Free",
    heroExplore: "See How It Works",
    dashHome: "Shop Overview",
    dashSales: "Sales & Bills",
    dashPurchases: "Purchases",
    dashInventory: "Stock & Items",
    dashParties: "Customers & Suppliers",
    dashExpenses: "Daily Expenses",
    dashSettings: "Shop Settings",
    signOut: "Sign Out",
    todaySales: "Today Sales",
    pendingMoney: "Pending Money",
    lowStock: "Low Stock Items",
    netProfit: "Daily Profit",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    printBill: "Print Bill",
    loading: "Loading...",
    footerCredit: "Developed & Maintained by AnyAstro Techno Solutions & PB",
  },
  hi: {
    brandName: "व्यापारसेतु",
    tagline: "आपका व्यापार। आपकी भाषा। आपका नियंत्रण।",
    navHome: "होम",
    navFeatures: "सुविधाएं",
    navPricing: "कीमत",
    navAbout: "हमारे बारे में",
    navContact: "संपर्क करें",
    navLogin: "लॉगिन",
    navOpenShop: "दुकान खोलें",
    navLanguage: "भाषा",
    heroStatus: "भारतीय व्यापारियों के लिए बना",
    heroTitle: "अपनी दुकान का रोज का काम बिना किसी झंझट के चलाएं।",
    heroSub: "बिल बनाएं, बाकी पैसा देखें, माल गिनें और रोज का मुनाफा अपनी भाषा में जानें।",
    heroStart: "मुफ्त शुरू करें",
    heroExplore: "यह कैसे काम करता है",
    dashHome: "दुकान का हाल",
    dashSales: "बिक्री और बिल",
    dashPurchases: "खरीदारी",
    dashInventory: "माल और स्टॉक",
    dashParties: "ग्राहक और सप्लायर",
    dashExpenses: "रोज के खर्चे",
    dashSettings: "दुकान सेटिंग्स",
    signOut: "बाहर निकलें",
    todaySales: "आज की बिक्री",
    pendingMoney: "बाकी पैसा",
    lowStock: "कम माल",
    netProfit: "रोज का मुनाफा",
    save: "सेव करें",
    cancel: "रद्द करें",
    delete: "हटाएं",
    printBill: "बिल प्रिंट करें",
    loading: "लोड हो रहा है...",
    footerCredit: "AnyAstro Techno Solutions और PB द्वारा बनाया और संभाला गया",
  },
  mr: {
    brandName: "व्यापारसेतू",
    tagline: "तुमचा व्यवसाय. तुमची भाषा. तुमचे नियंत्रण.",
    navHome: "मुख्यपृष्ठ",
    navFeatures: "सुविधा",
    navPricing: "किंमत",
    navAbout: "आमच्याबद्दल",
    navContact: "संपर्क",
    navLogin: "लॉगिन",
    navOpenShop: "दुकान उघडा",
    navLanguage: "भाषा",
    heroStatus: "भारतीय व्यापाऱ्यांसाठी तयार",
    heroTitle: "तुमच्या दुकानाचे रोजचे काम सोप्या पद्धतीने चालवा.",
    heroSub: "बिल बनवा, उधारीचे पैसे पहा, माल मोजा आणि रोजचा नफा तुमच्या भाषेत जाणा.",
    heroStart: "मोफत सुरू करा",
    heroExplore: "हे कसे काम करते",
    dashHome: "दुकानाचा आढावा",
    dashSales: "विक्री आणि बिले",
    dashPurchases: "खरेदी",
    dashInventory: "माल आणि स्टॉक",
    dashParties: "ग्राहक आणि पुरवठादार",
    dashExpenses: "रोजचे खर्च",
    dashSettings: "दुकान सेटिंग्ज",
    signOut: "बाहेर पडा",
    todaySales: "आजची विक्री",
    pendingMoney: "येणे बाकी पैसे",
    lowStock: "कमी माल",
    netProfit: "रोजचा नफा",
    save: "जतन करा",
    cancel: "रद्द करा",
    delete: "काढा",
    printBill: "बिल प्रिंट करा",
    loading: "लोड होत आहे...",
    footerCredit: "AnyAstro Techno Solutions आणि PB द्वारे तयार आणि देखभाल",
  },
  kn: {
    brandName: "ವ್ಯಾಪಾರಸೇತು",
    tagline: "ನಿಮ್ಮ ವ್ಯಾಪಾರ. ನಿಮ್ಮ ಭಾಷೆ. ನಿಮ್ಮ ನಿಯಂತ್ರಣ.",
    navHome: "ಮುಖಪುಟ",
    navFeatures: "ಸೌಲಭ್ಯಗಳು",
    navPricing: "ಬೆಲೆ",
    navAbout: "ನಮ್ಮ ಬಗ್ಗೆ",
    navContact: "ಸಂಪರ್ಕಿಸಿ",
    navLogin: "ಲಾಗಿನ್",
    navOpenShop: "ಅಂಗಡಿ ತೆರೆಯಿರಿ",
    navLanguage: "ಭಾಷೆ",
    heroStatus: "ಭಾರತೀಯ ವ್ಯಾಪಾರಿಗಳಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ",
    heroTitle: "ನಿಮ್ಮ ಅಂಗಡಿಯ ದೈನಂದಿನ ಕೆಲಸವನ್ನು ಸುಲಭವಾಗಿ ನಡೆಸಿ.",
    heroSub: "ಬಿಲ್ ಮಾಡಿ, ಬಾಕಿ ಹಣ ನೋಡಿ, ಸರಕು ಎಣಿಸಿ ಮತ್ತು ದೈನಂದಿನ ಲಾಭವನ್ನು ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ತಿಳಿಯಿರಿ.",
    heroStart: "ಉಚಿತವಾಗಿ ಪ್ರಾರಂಭಿಸಿ",
    heroExplore: "ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
    dashHome: "ಅಂಗಡಿ ವಿವರ",
    dashSales: "ಮಾರಾಟ ಮತ್ತು ಬಿಲ್",
    dashPurchases: "ಖರೀದಿ",
    dashInventory: "ಸರಕು ಮತ್ತು ಸ್ಟಾಕ್",
    dashParties: "ಗ್ರಾಹಕರು ಮತ್ತು ಪೂರೈಕೆದಾರರು",
    dashExpenses: "ದೈನಂದಿನ ಖರ್ಚು",
    dashSettings: "ಅಂಗಡಿ ಸೆಟ್ಟಿಂಗ್ಸ್",
    signOut: "ಹೊರಗೆ ಬನ್ನಿ",
    todaySales: "ಇಂದಿನ ಮಾರಾಟ",
    pendingMoney: "ಬಾಕಿ ಹಣ",
    lowStock: "ಕಡಿಮೆ ಸರಕು",
    netProfit: "ದೈನಂದಿನ ಲಾಭ",
    save: "ಉಳಿಸಿ",
    cancel: "ರದ್ದುಮಾಡಿ",
    delete: "ಅಳಿಸಿ",
    printBill: "ಬಿಲ್ ಪ್ರಿಂಟ್ ಮಾಡಿ",
    loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    footerCredit: "AnyAstro Techno Solutions ಮತ್ತು PB ಅವರಿಂದ ನಿರ್ಮಿಸಲಾಗಿದೆ",
  },
  ta: {
    brandName: "வியாபார்சேது",
    tagline: "உங்கள் வியாபாரம். உங்கள் மொழி. உங்கள் கட்டுப்பாடு.",
    navHome: "முகப்பு",
    navFeatures: "வசதிகள்",
    navPricing: "விலை",
    navAbout: "எங்களை பற்றி",
    navContact: "தொடர்புக்கு",
    navLogin: "உள்நுழைக",
    navOpenShop: "கடையை திற",
    navLanguage: "மொழி",
    heroStatus: "இந்திய வியாபாரிகளுக்காக உருவாக்கப்பட்டது",
    heroTitle: "உங்கள் கடையின் அன்றாட வேலையை எளிதாக நடத்துங்கள்.",
    heroSub: "பில் போடுங்கள், பாக்கி பணத்தை பாருங்கள், சரக்கு எண்ணுங்கள் மற்றும் தினசரி லாபத்தை உங்கள் மொழியில் அறியுங்கள்.",
    heroStart: "இலவசமாக தொடங்கு",
    heroExplore: "எப்படி வேலை செய்கிறது",
    dashHome: "கடை சுருக்கம்",
    dashSales: "விற்பனை மற்றும் பில்",
    dashPurchases: "கொள்முதல்",
    dashInventory: "சரக்கு இருப்பு",
    dashParties: "வாடிக்கையாளர்கள்",
    dashExpenses: "தினசரி செலவு",
    dashSettings: "கடை அமைப்புகள்",
    signOut: "வெளியேறு",
    todaySales: "இன்றைய விற்பனை",
    pendingMoney: "பாக்கி பணம்",
    lowStock: "குறைந்த சரக்கு",
    netProfit: "தினசரி லாபம்",
    save: "சேமி",
    cancel: "ரத்து செய்",
    delete: "நீக்கு",
    printBill: "பில் அச்சிடு",
    loading: "ஏற்றப்படுகிறது...",
    footerCredit: "AnyAstro Techno Solutions மற்றும் PB உருவாக்கி பராமரிக்கிறது",
  },
  te: {
    brandName: "వ్యాపార్‌సేతు",
    tagline: "మీ వ్యాపారం. మీ భాష. మీ నియంత్రణ.",
    navHome: "హోమ్",
    navFeatures: "సౌకర్యాలు",
    navPricing: "ధర",
    navAbout: "మా గురించి",
    navContact: "సంప్రదించండి",
    navLogin: "లాగిన్",
    navOpenShop: "షాప్ తెరవండి",
    navLanguage: "భాష",
    heroStatus: "భారతీయ వ్యాపారుల కోసం తయారు చేయబడింది",
    heroTitle: "మీ షాప్ రోజువారీ పనిని సులభంగా నడపండి.",
    heroSub: "బిల్లులు వేయండి, బాకీ డబ్బు చూడండి, సరుకు లెక్కించండి మరియు రోజువారీ లాభాన్ని మీ భాషలో తెలుసుకోండి.",
    heroStart: "ఉచితంగా ప్రారంభించండి",
    heroExplore: "ఇది ఎలా పనిచేస్తుంది",
    dashHome: "షాప్ వివరాలు",
    dashSales: "అమ్మకాలు మరియు బిల్లులు",
    dashPurchases: "కొనుగోళ్లు",
    dashInventory: "సరుకు నిల్వ",
    dashParties: "కస్టమర్లు మరియు సప్లయర్లు",
    dashExpenses: "రోజువారీ ఖర్చులు",
    dashSettings: "షాప్ సెట్టింగ్స్",
    signOut: "బయటకు వెళ్ళండి",
    todaySales: "నేటి అమ్మకాలు",
    pendingMoney: "బాకీ డబ్బు",
    lowStock: "తక్కువ సరుకు",
    netProfit: "రోజువారీ లాభం",
    save: "సేవ్ చేయండి",
    cancel: "రద్దు చేయండి",
    delete: "తొలగించండి",
    printBill: "బిల్ ప్రింట్ చేయండి",
    loading: "లోడ్ అవుతోంది...",
    footerCredit: "AnyAstro Techno Solutions మరియు PB ద్వారా రూపొందించబడింది",
  },
  gu: {
    brandName: "વ્યાપારસેતુ",
    tagline: "તમારો ધંધો. તમારી ભાષા. તમારું નિયંત્રણ.",
    navHome: "હોમ",
    navFeatures: "સુવિધાઓ",
    navPricing: "કિંમત",
    navAbout: "અમારા વિશે",
    navContact: "સંપર્ક",
    navLogin: "લોગિન",
    navOpenShop: "દુકાન ખોલો",
    navLanguage: "ભાષા",
    heroStatus: "ભારતીય વેપારીઓ માટે બનાવેલ",
    heroTitle: "તમારી દુકાનનું રોજનું કામ સરળતાથી ચલાવો.",
    heroSub: "બિલ બનાવો, બાકી પૈસા જુઓ, માલ ગણો અને રોજનો નફો તમારી ભાષામાં જાણો.",
    heroStart: "મફત શરૂ કરો",
    heroExplore: "આ કેવી રીતે કામ કરે છે",
    dashHome: "દુકાનની વિગત",
    dashSales: "વેચાણ અને બિલ",
    dashPurchases: "ખરીદી",
    dashInventory: "માલ અને સ્ટોક",
    dashParties: "ગ્રાહકો અને સપ્લાયર",
    dashExpenses: "રોજના ખર્ચા",
    dashSettings: "દુકાન સેટિંગ્સ",
    signOut: "બહાર નીકળો",
    todaySales: "આજનું વેચાણ",
    pendingMoney: "બાકી પૈસા",
    lowStock: "ઓછો માલ",
    netProfit: "રોજનો નફો",
    save: "સેવ કરો",
    cancel: "રદ કરો",
    delete: "કાઢી નાખો",
    printBill: "બિલ પ્રિન્ટ કરો",
    loading: "લોડ થઈ રહ્યું છે...",
    footerCredit: "AnyAstro Techno Solutions અને PB દ્વારા બનાવેલ અને સંચાલિત",
  },
  pa: {
    brandName: "ਵਿਆਪਾਰਸੇਤੂ",
    tagline: "ਤੁਹਾਡਾ ਕਾਰੋਬਾਰ। ਤੁਹਾਡੀ ਭਾਸ਼ਾ। ਤੁਹਾਡਾ ਕੰਟਰੋਲ।",
    navHome: "ਹੋਮ",
    navFeatures: "ਸਹੂਲਤਾਂ",
    navPricing: "ਕੀਮਤ",
    navAbout: "ਸਾਡੇ ਬਾਰੇ",
    navContact: "ਸੰਪਰਕ",
    navLogin: "ਲੌਗਇਨ",
    navOpenShop: "ਦੁਕਾਨ ਖੋਲ੍ਹੋ",
    navLanguage: "ਭਾਸ਼ਾ",
    heroStatus: "ਭਾਰਤੀ ਵਪਾਰੀਆਂ ਲਈ ਬਣਾਇਆ ਗਿਆ",
    heroTitle: "ਆਪਣੀ ਦੁਕਾਨ ਦਾ ਰੋਜ਼ਾਨਾ ਕੰਮ ਬਿਨਾਂ ਕਿਸੇ ਝੰਜਟ ਦੇ ਚਲਾਓ।",
    heroSub: "ਬਿੱਲ ਬਣਾਓ, ਬਕਾਇਆ ਪੈਸੇ ਦੇਖੋ, ਸਮਾਨ ਗਿਣੋ ਅਤੇ ਰੋਜ਼ਾਨਾ ਮੁਨਾਫ਼ਾ ਆਪਣੀ ਭਾਸ਼ਾ ਵਿੱਚ ਜਾਣੋ।",
    heroStart: "ਮੁਫ਼ਤ ਸ਼ੁਰੂ ਕਰੋ",
    heroExplore: "ਇਹ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ",
    dashHome: "ਦੁਕਾਨ ਦਾ ਹਾਲ",
    dashSales: "ਵਿਕਰੀ ਅਤੇ ਬਿੱਲ",
    dashPurchases: "ਖਰੀਦਦਾਰੀ",
    dashInventory: "ਸਮਾਨ ਅਤੇ ਸਟਾਕ",
    dashParties: "ਗਾਹਕ ਅਤੇ ਸਪਲਾਇਰ",
    dashExpenses: "ਰੋਜ਼ਾਨਾ ਖਰਚੇ",
    dashSettings: "ਦੁਕਾਨ ਸੈਟਿੰਗਾਂ",
    signOut: "ਬਾਹਰ ਜਾਓ",
    todaySales: "ਅੱਜ ਦੀ ਵਿਕਰੀ",
    pendingMoney: "ਬਕਾਇਆ ਪੈਸੇ",
    lowStock: "ਘੱਟ ਸਮਾਨ",
    netProfit: "ਰੋਜ਼ਾਨਾ ਮੁਨਾਫ਼ਾ",
    save: "ਸੇਵ ਕਰੋ",
    cancel: "ਰੱਦ ਕਰੋ",
    delete: "ਹਟਾਓ",
    printBill: "ਬਿੱਲ ਪ੍ਰਿੰਟ ਕਰੋ",
    loading: "ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ...",
    footerCredit: "AnyAstro Techno Solutions ਅਤੇ PB ਵੱਲੋਂ ਬਣਾਇਆ ਅਤੇ ਸੰਭਾਲਿਆ ਗਿਆ",
  },
  ml: {
    brandName: "വ്യാപാർസേതു",
    tagline: "നിങ്ങളുടെ വ്യാപാരം. നിങ്ങളുടെ ഭാഷ. നിങ്ങളുടെ നിയന്ത്രണം.",
    navHome: "ഹോം",
    navFeatures: "സൗകര്യങ്ങൾ",
    navPricing: "വില",
    navAbout: "ഞങ്ങളെക്കുറിച്ച്",
    navContact: "ബന്ധപ്പെടുക",
    navLogin: "ലോഗിൻ",
    navOpenShop: "കട തുറക്കുക",
    navLanguage: "ഭാഷ",
    heroStatus: "ഇന്ത്യൻ വ്യാപാരികൾക്കായി നിർമ്മിച്ചത്",
    heroTitle: "നിങ്ങളുടെ കടയിലെ ദൈനംദിന കാര്യങ്ങൾ എളുപ്പത്തിൽ നടത്തുക.",
    heroSub: "ബിൽ തയ്യാറാക്കുക, ബാക്കി പണം നോക്കുക, സ്റ്റോക്ക് എണ്ണുക, ദിവസേനയുള്ള ലാഭം നിങ്ങളുടെ ഭാഷയിൽ അറിയുക.",
    heroStart: "സൗജന്യമായി തുടങ്ങുക",
    heroExplore: "ഇത് എങ്ങനെ പ്രവർത്തിക്കുന്നു",
    dashHome: "കടയുടെ വിവരങ്ങൾ",
    dashSales: "വിൽപ്പനയും ബില്ലും",
    dashPurchases: "വാങ്ങലുകൾ",
    dashInventory: "സ്റ്റോക്ക്",
    dashParties: "ഉപഭോക്താക്കൾ",
    dashExpenses: "ദൈനംദിന ചെലവ്",
    dashSettings: "കട സെറ്റിംഗ്സ്",
    signOut: "പുറത്തുപോകുക",
    todaySales: "ഇന്നത്തെ വിൽപ്പന",
    pendingMoney: "ബാക്കി പണം",
    lowStock: "കുറഞ്ഞ സ്റ്റോക്ക്",
    netProfit: "ദിവസ ലാഭം",
    save: "സേവ് ചെയ്യുക",
    cancel: "റദ്ദാക്കുക",
    delete: "നീക്കം ചെയ്യുക",
    printBill: "ബിൽ പ്രിന്റ് ചെയ്യുക",
    loading: "ലോഡ് ചെയ്യുന്നു...",
    footerCredit: "AnyAstro Techno Solutions, PB എന്നിവർ നിർമ്മിച്ച് പരിപാലിക്കുന്നത്",
  },
  bn: {
    brandName: "ব্যাপারসেতু",
    tagline: "আপনার ব্যবসা। আপনার ভাষা। আপনার নিয়ন্ত্রণ।",
    navHome: "হোম",
    navFeatures: "সুবিধা",
    navPricing: "দাম",
    navAbout: "আমাদের সম্পর্কে",
    navContact: "যোগাযোগ",
    navLogin: "লগইন",
    navOpenShop: "দোকান খুলুন",
    navLanguage: "ভাষা",
    heroStatus: "ভারতীয় ব্যবসায়ীদের জন্য তৈরি",
    heroTitle: "আপনার দোকানের প্রতিদিনের কাজ সহজভাবে চালান।",
    heroSub: "বিল তৈরি করুন, বাকি টাকা দেখুন, মাল গুনুন এবং প্রতিদিনের লাভ নিজের ভাষায় জানুন।",
    heroStart: "বিনামূল্যে শুরু করুন",
    heroExplore: "কীভাবে কাজ করে",
    dashHome: "দোকানের হিসাব",
    dashSales: "বিক্রি ও বিল",
    dashPurchases: "কেনাকাটা",
    dashInventory: "মাল ও স্টক",
    dashParties: "ক্রেতা ও সাপ্লায়ার",
    dashExpenses: "প্রতিদিনের খরচ",
    dashSettings: "দোকান সেটিংস",
    signOut: "বের হন",
    todaySales: "আজকের বিক্রি",
    pendingMoney: "বাকি টাকা",
    lowStock: "কম মাল",
    netProfit: "প্রতিদিনের লাভ",
    save: "সেভ করুন",
    cancel: "বাতিল করুন",
    delete: "মুছুন",
    printBill: "বিল প্রিন্ট করুন",
    loading: "লোড হচ্ছে...",
    footerCredit: "AnyAstro Techno Solutions এবং PB দ্বারা তৈরি ও পরিচালিত",
  },
  or: {
    brandName: "ବ୍ୟାପାରସେତୁ",
    tagline: "ଆପଣଙ୍କ ବ୍ୟବସାୟ। ଆପଣଙ୍କ ଭାଷା। ଆପଣଙ୍କ ନିୟନ୍ତ୍ରଣ।",
    navHome: "ହୋମ୍",
    navFeatures: "ସୁବିଧା",
    navPricing: "ମୂଲ୍ୟ",
    navAbout: "ଆମ ବିଷୟରେ",
    navContact: "ଯୋଗାଯୋଗ",
    navLogin: "ଲଗଇନ୍",
    navOpenShop: "ଦୋକାନ ଖୋଲନ୍ତୁ",
    navLanguage: "ଭାଷା",
    heroStatus: "ଭାରତୀୟ ବ୍ୟବସାୟୀଙ୍କ ପାଇଁ ନିର୍ମିତ",
    heroTitle: "ଆପଣଙ୍କ ଦୋକାନର ଦୈନନ୍ଦିନ କାମ ସହଜରେ ଚଳାନ୍ତୁ।",
    heroSub: "ବିଲ୍ କରନ୍ତୁ, ବାକି ଟଙ୍କା ଦେଖନ୍ତୁ, ମାଲ୍ ଗଣନ୍ତୁ ଏବଂ ଦୈନିକ ଲାଭ ନିଜ ଭାଷାରେ ଜାଣନ୍ତୁ।",
    heroStart: "ମାଗଣାରେ ଆରମ୍ଭ କରନ୍ତୁ",
    heroExplore: "ଏହା କିପରି କାମ କରେ",
    dashHome: "ଦୋକାନ ବିବରଣୀ",
    dashSales: "ବିକ୍ରି ଓ ବିଲ୍",
    dashPurchases: "କିଣାକିଣି",
    dashInventory: "ମାଲ୍ ଓ ଷ୍ଟକ୍",
    dashParties: "ଗ୍ରାହକ ଓ ସପ୍ଲାୟର୍",
    dashExpenses: "ଦୈନିକ ଖର୍ଚ୍ଚ",
    dashSettings: "ଦୋକାନ ସେଟିଂସ୍",
    signOut: "ବାହାରକୁ ଯାଆନ୍ତୁ",
    todaySales: "ଆଜିର ବିକ୍ରି",
    pendingMoney: "ବାକି ଟଙ୍କା",
    lowStock: "କମ୍ ମାଲ୍",
    netProfit: "ଦୈନିକ ଲାଭ",
    save: "ସେଭ୍ କରନ୍ତୁ",
    cancel: "ବାତିଲ୍ କରନ୍ତୁ",
    delete: "ହଟାନ୍ତୁ",
    printBill: "ବିଲ୍ ପ୍ରିଣ୍ଟ କରନ୍ତୁ",
    loading: "ଲୋଡ୍ ହେଉଛି...",
    footerCredit: "AnyAstro Techno Solutions ଏବଂ PB ଦ୍ୱାରା ନିର୍ମିତ ଓ ପରିଚାଳିତ",
  },
  bho: {
    brandName: "व्यापारसेतु",
    tagline: "रउआ के व्यापार। रउआ के भाषा। रउआ के काबू।",
    navHome: "होम",
    navFeatures: "सुविधा",
    navPricing: "दाम",
    navAbout: "हमनी के बारे में",
    navContact: "संपर्क करीं",
    navLogin: "लॉगिन",
    navOpenShop: "दुकान खोलीं",
    navLanguage: "भाषा",
    heroStatus: "भारतीय व्यापारी लोग खातिर बनावल",
    heroTitle: "आपन दुकान के रोज के काम बिना झंझट के चलाईं।",
    heroSub: "बिल बनाईं, बाकी पईसा देखीं, माल गिनीं आ रोज के कमाई आपन भाषा में जानीं।",
    heroStart: "मुफ्त शुरू करीं",
    heroExplore: "ई कइसे काम करेला",
    dashHome: "दुकान के हाल",
    dashSales: "बिक्री आ बिल",
    dashPurchases: "खरीदारी",
    dashInventory: "माल आ स्टॉक",
    dashParties: "ग्राहक आ सप्लायर",
    dashExpenses: "रोज के खरचा",
    dashSettings: "दुकान सेटिंग",
    signOut: "बाहर निकलीं",
    todaySales: "आज के बिक्री",
    pendingMoney: "बाकी पईसा",
    lowStock: "कम माल",
    netProfit: "रोज के कमाई",
    save: "सेव करीं",
    cancel: "रद्द करीं",
    delete: "हटाईं",
    printBill: "बिल प्रिंट करीं",
    loading: "लोड हो रहल बा...",
    footerCredit: "AnyAstro Techno Solutions आ PB द्वारा बनावल आ संभालल गइल",
  },
  ur: {
    brandName: "ویاپارسیتو",
    tagline: "آپ کا کاروبار۔ آپ کی زبان۔ آپ کا اختیار۔",
    navHome: "ہوم",
    navFeatures: "سہولیات",
    navPricing: "قیمت",
    navAbout: "ہمارے بارے میں",
    navContact: "رابطہ کریں",
    navLogin: "لاگ ان",
    navOpenShop: "دکان کھولیں",
    navLanguage: "زبان",
    heroStatus: "ہندوستانی تاجروں کے لیے بنایا گیا",
    heroTitle: "اپنی دکان کا روزانہ کا کام آسانی سے چلائیں۔",
    heroSub: "بل بنائیں، بقایا رقم دیکھیں، مال گنیں اور روزانہ کا منافع اپنی زبان میں جانیں۔",
    heroStart: "مفت شروع کریں",
    heroExplore: "یہ کیسے کام کرتا ہے",
    dashHome: "دکان کا خلاصہ",
    dashSales: "فروخت اور بل",
    dashPurchases: "خریداری",
    dashInventory: "مال اور اسٹاک",
    dashParties: "گاہک اور سپلائر",
    dashExpenses: "روزانہ کے اخراجات",
    dashSettings: "دکان کی سیٹنگز",
    signOut: "باہر نکلیں",
    todaySales: "آج کی فروخت",
    pendingMoney: "بقایا رقم",
    lowStock: "کم مال",
    netProfit: "روزانہ منافع",
    save: "محفوظ کریں",
    cancel: "منسوخ کریں",
    delete: "حذف کریں",
    printBill: "بل پرنٹ کریں",
    loading: "لوڈ ہو رہا ہے...",
    footerCredit: "AnyAstro Techno Solutions اور PB کی طرف سے تیار اور منظم",
  },
  ar: {
    brandName: "فيابارسيتو",
    tagline: "عملك. لغتك. تحكمك.",
    navHome: "الرئيسية",
    navFeatures: "الميزات",
    navPricing: "الأسعار",
    navAbout: "من نحن",
    navContact: "اتصل بنا",
    navLogin: "تسجيل الدخول",
    navOpenShop: "افتح المتجر",
    navLanguage: "اللغة",
    heroStatus: "مصمم لأصحاب الأعمال",
    heroTitle: "أدر عمل متجرك اليومي بكل سهولة.",
    heroSub: "أنشئ الفواتير، تابع المبالغ المستحقة، احسب البضائع، واعرف ربحك اليومي بلغتك.",
    heroStart: "ابدأ مجانا",
    heroExplore: "كيف يعمل",
    dashHome: "ملخص المتجر",
    dashSales: "المبيعات والفواتير",
    dashPurchases: "المشتريات",
    dashInventory: "المخزون",
    dashParties: "العملاء والموردون",
    dashExpenses: "المصاريف اليومية",
    dashSettings: "إعدادات المتجر",
    signOut: "تسجيل الخروج",
    todaySales: "مبيعات اليوم",
    pendingMoney: "المبالغ المعلقة",
    lowStock: "بضائع منخفضة",
    netProfit: "الربح اليومي",
    save: "حفظ",
    cancel: "إلغاء",
    delete: "حذف",
    printBill: "طباعة الفاتورة",
    loading: "جاري التحميل...",
    footerCredit: "تم التطوير والصيانة بواسطة AnyAstro Techno Solutions و PB",
  },
};

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [businesses, setBusinesses] = useState([]);
  const [activeBusinessId, setActiveBusinessId] = useState(
    () => localStorage.getItem("vyaparsetu_business_id") || ""
  );
  const [businessLoading, setBusinessLoading] = useState(false);
  const [lang, setLangState] = useState(
    () => localStorage.getItem("vyaparsetu_lang") || "en"
  );

  const currentLanguage = useMemo(
    () => LANGUAGES.find((item) => item.code === lang) || LANGUAGES[0],
    [lang]
  );

  const isRtl = currentLanguage.dir === "rtl";

  useEffect(() => {
    document.documentElement.lang = currentLanguage.code;
    document.documentElement.dir = currentLanguage.dir;
    localStorage.setItem("vyaparsetu_lang", currentLanguage.code);
  }, [currentLanguage]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setBusinesses([]);
      setBusinessLoading(false);
      return;
    }

    setBusinessLoading(true);
    const q = query(
      collection(db, "businesses"),
      where("ownerId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));
        setBusinesses(list);

        if (list.length > 0) {
          const exists = list.some((b) => b.id === activeBusinessId);
          if (!exists) {
            setActiveBusinessId(list[0].id);
            localStorage.setItem("vyaparsetu_business_id", list[0].id);
          }
        }
        setBusinessLoading(false);
      },
      () => {
        setBusinessLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, activeBusinessId]);

  const business = useMemo(
    () => businesses.find((b) => b.id === activeBusinessId) || businesses[0] || null,
    [businesses, activeBusinessId]
  );

  const setLang = (code) => {
    const valid = LANGUAGES.some((item) => item.code === code);
    setLangState(valid ? code : "en");
  };

  const selectBusiness = (id) => {
    setActiveBusinessId(id);
    localStorage.setItem("vyaparsetu_business_id", id);
  };

  const createBusiness = async (details) => {
    if (!user) return null;
    const docRef = await addDoc(collection(db, "businesses"), {
      name: details.name?.trim() || "My Shop",
      phone: details.phone?.trim() || "",
      address: details.address?.trim() || "",
      billFooter: details.billFooter?.trim() || "Thank you for your business.",
      defaultLang: lang,
      ownerId: user.uid,
      ownerEmail: user.email || "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    selectBusiness(docRef.id);
    return docRef.id;
  };

  const updateBusiness = async (updates) => {
    if (!business?.id) return;
    await updateDoc(doc(db, "businesses", business.id), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  };

  const logout = async () => {
    await signOut(auth);
    localStorage.removeItem("vyaparsetu_business_id");
    setActiveBusinessId("");
  };

  const t = (key) => {
    const activePack = DICTIONARY[lang] || DICTIONARY.en;
    return activePack[key] || DICTIONARY.en[key] || key;
  };

  const value = {
    user,
    authLoading,
    business,
    businesses,
    businessLoading,
    selectBusiness,
    createBusiness,
    updateBusiness,
    logout,
    lang,
    setLang,
    isRtl,
    languages: LANGUAGES,
    t,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return context;
}