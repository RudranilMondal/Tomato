export type AppLanguage = 'en' | 'hi' | 'pa';

export const LANGUAGE_OPTIONS: Array<{ code: AppLanguage; label: string; nativeLabel: string }> = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'pa', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ' }
];

/**
 * Exact UI phrase translations from English -> Hindi & Punjabi.
 * Used both via `t()` and by the lossless DOM MutationObserver translator
 * so every screen across Rider & Customer apps translates cleanly.
 */
export const PHRASE_TRANSLATIONS: Record<string, { hi: string; pa: string }> = {
  // App & Language
  'App Language': { hi: 'ऐप की भाषा', pa: 'ਐਪ ਦੀ ਭਾਸ਼ਾ' },
  'Language': { hi: 'भाषा', pa: 'ਭਾਸ਼ਾ' },
  'Select Language': { hi: 'भाषा चुनें', pa: 'ਭਾਸ਼ਾ ਚੁਣੋ' },
  'English': { hi: 'English', pa: 'English' },

  // Rider Navigation & Drawer
  'Dashboard': { hi: 'डैशबोर्ड', pa: 'ਡੈਸ਼ਬੋਰਡ' },
  'Ride Requests': { hi: 'राइड अनुरोध', pa: 'ਰਾਈਡ ਬੇਨਤੀਆਂ' },
  'Active Ride': { hi: 'सक्रिय राइड', pa: 'ਸਰਗਰਮ ਰਾਈਡ' },
  'Earnings': { hi: 'कमाई', pa: 'ਕਮਾਈ' },
  'Documents': { hi: 'दस्तावेज़', pa: 'ਦਸਤਾਵੇਜ਼' },
  'Virtual ID Card': { hi: 'वर्चुअल आईडी कार्ड', pa: 'ਵਰਚੁਅਲ ਆਈਡੀ ਕਾਰਡ' },
  'Support & Help': { hi: 'सहायता और मदद', pa: 'ਸਹਾਇਤਾ ਅਤੇ ਮਦਦ' },
  'My Profile': { hi: 'मेरी प्रोफ़ाइल', pa: 'ਮੇਰੀ ਪ੍ਰੋਫਾਈਲ' },
  'Overview, duty radar & daily milestone': { hi: 'सारांश, ड्यूटी रडार और दैनिक लक्ष्य', pa: 'ਸੰਖੇਪ, ਡਿਊਟੀ ਰਡਾਰ ਅਤੇ ਰੋਜ਼ਾਨਾ ਟੀਚਾ' },
  'Incoming and available orders feed': { hi: 'आने वाले और उपलब्ध ऑर्डर', pa: 'ਆਉਣ ਵਾਲੇ ਅਤੇ ਉਪਲਬਧ ਆਰਡਰ' },
  'Ongoing delivery steps & navigation': { hi: 'चालू डिलीवरी चरण और नेविगेशन', pa: 'ਚੱਲ ਰਹੀ ਡਿਲੀਵਰੀ ਦੇ ਪੜਾਅ ਅਤੇ ਨੈਵੀਗੇਸ਼ਨ' },
  'Payouts, tips & completed trip history': { hi: 'भुगतान, टिप और पूरी की गई ट्रिप्स', pa: 'ਭੁਗਤਾਨ, ਟਿਪਸ ਅਤੇ ਪੂਰੀਆਂ ਹੋਈਆਂ ਟ੍ਰਿਪਸ' },
  'Driving license, RC & KYC compliance': { hi: 'ड्राइविंग लाइसेंस, आरसी और केवाईसी', pa: 'ਡਰਾਈਵਿੰਗ ਲਾਇਸੈਂਸ, ਆਰਸੀ ਅਤੇ ਕੇਵਾਈਸੀ' },
  'Official digital fleet partner badge & QR': { hi: 'आधिकारिक डिजिटल पार्टनर बैज और QR', pa: 'ਅਧਿਕਾਰਤ ਡਿਜੀਟਲ ਪਾਰਟਨਰ ਬੈਜ ਅਤੇ QR' },
  '24x7 Emergency SOS & fleet helpdesk': { hi: '24x7 आपातकालीन SOS और हेल्पडेस्क', pa: '24x7 ਐਮਰਜੈਂਸੀ SOS ਅਤੇ ਹੈਲਪਡੈਸਕ' },
  'Personal info, vehicle & bank details': { hi: 'व्यक्तिगत जानकारी, वाहन और बैंक विवरण', pa: 'ਨਿੱਜੀ ਜਾਣਕਾਰੀ, ਵਾਹਨ ਅਤੇ ਬੈਂਕ ਵੇਰਵੇ' },

  // Rider Top Bar & Duty
  'ON DUTY': { hi: 'ड्यूटी पर', pa: 'ਡਿਊਟੀ ਤੇ' },
  'OFFLINE': { hi: 'ऑफ़लाइन', pa: 'ਆਫਲਾਈਨ' },
  'Go Online': { hi: 'ऑनलाइन जाएं', pa: 'ਆਨਲਾਈਨ ਜਾਓ' },
  'Go Offline': { hi: 'ऑफ़लाइन जाएं', pa: 'ਆਫਲਾਈਨ ਜਾਓ' },
  'SOS': { hi: 'SOS', pa: 'SOS' },
  'Exit': { hi: 'बाहर निकलें', pa: 'ਬਾਹਰ ਨਿਕਲੋ' },
  'Sign Out': { hi: 'साइन आउट', pa: 'ਸਾਈਨ ਆਉਟ' },
  'Delivery Partner': { hi: 'डिलीवरी पार्टनर', pa: 'ਡਿਲੀਵਰੀ ਪਾਰਟਨਰ' },
  'You are currently Offline': { hi: 'आप अभी ऑफ़लाइन हैं', pa: 'ਤੁਸੀਂ ਇਸ ਸਮੇਂ ਆਫਲਾਈਨ ਹੋ' },
  'Go online to receive nearby pickup orders and start earning.': { hi: 'पास के ऑर्डर पाने और कमाई शुरू करने के लिए ऑनलाइन जाएं।', pa: 'ਨੇੜਲੇ ਆਰਡਰ ਪ੍ਰਾਪਤ ਕਰਨ ਅਤੇ ਕਮਾਈ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਆਨਲਾਈਨ ਜਾਓ।' },
  'Offline Station': { hi: 'ऑफ़लाइन स्टेशन', pa: 'ਆਫਲਾਈਨ ਸਟੇਸ਼ਨ' },
  "Today's Earnings": { hi: 'आज की कमाई', pa: 'ਅੱਜ ਦੀ ਕਮਾਈ' },
  'Trips Completed': { hi: 'पूरी की गई ट्रिप्स', pa: 'ਪੂਰੀਆਂ ਹੋਈਆਂ ਟ੍ਰਿਪਸ' },
  'Daily Peak Milestone': { hi: 'दैनिक पीक लक्ष्य', pa: 'ਰੋਜ਼ਾਨਾ ਪੀਕ ਟੀਚਾ' },
  'Accept Delivery': { hi: 'डिलीवरी स्वीकार करें', pa: 'ਡਿਲੀਵਰੀ ਸਵੀਕਾਰ ਕਰੋ' },
  'Reject': { hi: 'अस्वीकार करें', pa: 'ਰੱਦ ਕਰੋ' },
  'Arrived at Restaurant': { hi: 'रेस्तरां पहुंच गए', pa: 'ਰੈਸਟੋਰੈਂਟ ਪਹੁੰਚ ਗਏ' },
  'Verify Pickup': { hi: 'पिकअप सत्यापित करें', pa: 'ਪਿਕਅੱਪ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ' },
  'Arrived at Customer': { hi: 'ग्राहक के पास पहुंच गए', pa: 'ਗਾਹਕ ਕੋਲ ਪਹੁੰਚ ਗਏ' },
  'Complete Delivery': { hi: 'डिलीवरी पूरी करें', pa: 'ਡਿਲੀਵਰੀ ਪੂਰੀ ਕਰੋ' },
  'Profile': { hi: 'प्रोफ़ाइल', pa: 'ਪ੍ਰੋਫਾਈਲ' },
  'Trips': { hi: 'ट्रिप्स', pa: 'ਟ੍ਰਿਪਸ' },
  'KYC & Docs': { hi: 'KYC और दस्तावेज़', pa: 'KYC ਅਤੇ ਦਸਤਾਵੇਜ਼' },
  'Quick Actions': { hi: 'त्वरित कार्य', pa: 'ਤੁਰੰਤ ਕਾਰਵਾਈਆਂ' },
  'Requests': { hi: 'अनुरोध', pa: 'ਬੇਨਤੀਆਂ' },
  'Active': { hi: 'सक्रिय', pa: 'ਸਰਗਰਮ' },
  'Docs': { hi: 'दस्तावेज़', pa: 'ਦਸਤਾਵੇਜ਼' },
  'Support': { hi: 'सहायता', pa: 'ਸਹਾਇਤਾ' },
  'Home': { hi: 'होम', pa: 'ਹੋਮ' },

  // Rider Support Ticket System
  'Rider Support Tickets': { hi: 'राइडर सहायता टिकट', pa: 'ਰਾਈਡਰ ਸਹਾਇਤਾ ਟਿਕਟਾਂ' },
  'Raise any issue directly to Admin Fleet Support': { hi: 'किसी भी समस्या के लिए सीधे एडमिन सपोर्ट को टिकट भेजें', pa: 'ਕਿਸੇ ਵੀ ਸਮੱਸਿਆ ਲਈ ਸਿੱਧੇ ਐਡਮਿਨ ਸਪੋਰਟ ਨੂੰ ਟਿਕਟ ਭੇਜੋ' },
  'Raise Ticket': { hi: 'टिकट बनाएं', pa: 'ਟਿਕਟ ਬਣਾਓ' },
  'Issue Category': { hi: 'समस्या की श्रेणी', pa: 'ਸਮੱਸਿਆ ਦੀ ਸ਼੍ਰੇਣੀ' },
  'Priority': { hi: 'प्राथमिकता', pa: 'ਤਰਜੀਹ' },
  'Order ID (Optional)': { hi: 'ऑर्डर आईडी (वैकल्पिक)', pa: 'ਆਰਡਰ ਆਈਡੀ (ਵਿਕਲਪਿਕ)' },
  'Subject *': { hi: 'विषय *', pa: 'ਵਿਸ਼ਾ *' },
  'Description *': { hi: 'विवरण *', pa: 'ਵੇਰਵਾ *' },
  'Submit Support Ticket': { hi: 'सहायता टिकट सबमिट करें', pa: 'ਸਹਾਇਤਾ ਟਿਕਟ ਜਮ੍ਹਾਂ ਕਰੋ' },
  'No support tickets yet': { hi: 'अभी तक कोई सहायता टिकट नहीं है', pa: 'ਅਜੇ ਤੱਕ ਕੋਈ ਸਹਾਇਤਾ ਟਿਕਟ ਨਹੀਂ ਹੈ' },
  'Facing a payout, order, KYC, or app issue? Raise a ticket for our Admin team.': { hi: 'भुगतान, ऑर्डर, KYC या ऐप की समस्या है? हमारी एडमिन टीम के लिए टिकट बनाएं।', pa: 'ਭੁਗਤਾਨ, ਆਰਡਰ, KYC ਜਾਂ ਐਪ ਦੀ ਸਮੱਸਿਆ ਹੈ? ਸਾਡੀ ਐਡਮਿਨ ਟੀਮ ਲਈ ਟਿਕਟ ਬਣਾਓ।' },
  '+ Raise First Ticket': { hi: '+ पहला टिकट बनाएं', pa: '+ ਪਹਿਲੀ ਟਿਕਟ ਬਣਾਓ' },
  'OPEN': { hi: 'खुला', pa: 'ਖੁੱਲ੍ਹਾ' },
  'IN PROGRESS': { hi: 'प्रगति पर', pa: 'ਪ੍ਰਗਤੀ ਅਧੀਨ' },
  'RESOLVED': { hi: 'हल हो गया', pa: 'ਹੱਲ ਹੋ ਗਿਆ' },
  'CLOSED': { hi: 'बंद', pa: 'ਬੰਦ' },
  'Low': { hi: 'कम', pa: 'ਘੱਟ' },
  'Medium': { hi: 'मध्यम', pa: 'ਦਰਮਿਆਨਾ' },
  'High': { hi: 'उच्च', pa: 'ਉੱਚ' },
  'Urgent': { hi: 'अत्यावश्यक', pa: 'ਜ਼ਰੂਰੀ' },
  'Payout & Earnings': { hi: 'भुगतान और कमाई', pa: 'ਭੁਗਤਾਨ ਅਤੇ ਕਮਾਈ' },
  'Order / Pickup Issue': { hi: 'ऑर्डर / पिकअप समस्या', pa: 'ਆਰਡਰ / ਪਿਕਅੱਪ ਸਮੱਸਿਆ' },
  'Customer Issue': { hi: 'ग्राहक समस्या', pa: 'ਗਾਹਕ ਸਮੱਸਿਆ' },
  'KYC & Documents': { hi: 'KYC और दस्तावेज़', pa: 'KYC ਅਤੇ ਦਸਤਾਵੇਜ਼' },
  'Vehicle / Breakdown': { hi: 'वाहन / खराबी', pa: 'ਵਾਹਨ / ਖਰਾਬੀ' },
  'App Technical Bug': { hi: 'ऐप तकनीकी समस्या', pa: 'ਐਪ ਤਕਨੀਕੀ ਸਮੱਸਿਆ' },
  'Other Issue': { hi: 'अन्य समस्या', pa: 'ਹੋਰ ਸਮੱਸਿਆ' },
  'Rider Safety & Emergency SOS': { hi: 'राइडर सुरक्षा और आपातकालीन SOS', pa: 'ਰਾਈਡਰ ਸੁਰੱਖਿਆ ਅਤੇ ਐਮਰਜੈਂਸੀ SOS' },
  'Launch Emergency SOS': { hi: 'आपातकालीन SOS शुरू करें', pa: 'ਐਮਰਜੈਂਸੀ SOS ਸ਼ੁਰੂ ਕਰੋ' },
  'National Emergency (112)': { hi: 'राष्ट्रीय आपातकाल (112)', pa: 'ਰਾਸ਼ਟਰੀ ਐਮਰਜੈਂਸੀ (112)' },
  'Fleet Operations Guidelines': { hi: 'फ्लीट संचालन दिशानिर्देश', pa: 'ਫਲੀਟ ਸੰਚਾਲਨ ਦਿਸ਼ਾ-ਨਿਰਦੇਸ਼' },
  'Daily Rider Safety Checkpoints': { hi: 'दैनिक राइडर सुरक्षा जांच', pa: 'ਰੋਜ਼ਾਨਾ ਰਾਈਡਰ ਸੁਰੱਖਿਆ ਜਾਂਚ' },

  // Rider Virtual ID Card
  'Official Virtual ID Card': { hi: 'आधिकारिक वर्चुअल आईडी कार्ड', pa: 'ਅਧਿਕਾਰਤ ਵਰਚੁਅਲ ਆਈਡੀ ਕਾਰਡ' },
  'Present this live digital ID at restaurant pickup counters & security gates': { hi: 'रेस्तरां पिकअप काउंटर और सुरक्षा गेट पर यह लाइव डिजिटल आईडी दिखाएं', pa: 'ਰੈਸਟੋਰੈਂਟ ਪਿਕਅੱਪ ਕਾਊਂਟਰ ਅਤੇ ਸੁਰੱਖਿਆ ਗੇਟਾਂ ਤੇ ਇਹ ਲਾਈਵ ਡਿਜੀਟਲ ਆਈਡੀ ਦਿਖਾਓ' },
  'Hide Phone': { hi: 'फ़ोन छुपाएं', pa: 'ਫ਼ੋਨ ਲੁਕਾਓ' },
  'Show Full': { hi: 'पूरा दिखाएं', pa: 'ਪੂਰਾ ਦਿਖਾਓ' },
  'DELIVERY PARTNER ID': { hi: 'डिलीवरी पार्टनर आईडी', pa: 'ਡਿਲੀਵਰੀ ਪਾਰਟਨਰ ਆਈਡੀ' },
  'KYC VERIFIED': { hi: 'KYC सत्यापित', pa: 'KYC ਤਸਦੀਕਸ਼ੁਦਾ' },
  'PENDING KYC': { hi: 'KYC लंबित', pa: 'KYC ਬਕਾਇਆ' },
  'LIVE VERIFICATION BADGE': { hi: 'लाइव सत्यापन बैज', pa: 'ਲਾਈਵ ਤਸਦੀਕ ਬੈਜ' },
  'Authorized G1 Bites Delivery Partner. Valid only while clock ticks live.': { hi: 'अधिकृत G1 Bites डिलीवरी पार्टनर। केवल लाइव घड़ी चलने तक मान्य।', pa: 'ਅਧਿਕਾਰਤ G1 Bites ਡਿਲੀਵਰੀ ਪਾਰਟਨਰ। ਸਿਰਫ਼ ਲਾਈਵ ਘੜੀ ਚੱਲਣ ਤੱਕ ਵੈਧ।' },

  // Customer App
  'Delivery': { hi: 'डिलीवरी', pa: 'ਡਿਲੀਵਰੀ' },
  'Search': { hi: 'खोजें', pa: 'ਖੋਜੋ' },
  'Cart': { hi: 'कार्ट', pa: 'ਕਾਰਟ' },
  'Orders': { hi: 'ऑर्डर', pa: 'ਆਰਡਰ' },
  'My Account': { hi: 'मेरा खाता', pa: 'ਮੇਰਾ ਖਾਤਾ' },
  'Saved Addresses': { hi: 'सहेजे गए पते', pa: 'ਸੰਭਾਲੇ ਪਤੇ' },
  'Offers, Coupons & Promos': { hi: 'ऑफ़र, कूपन और प्रोमो', pa: 'ਆਫ਼ਰ, ਕੂਪਨ ਅਤੇ ਪ੍ਰੋਮੋ' },
  'Refer & Earn': { hi: 'रेफर करें और कमाएं', pa: 'ਰੇਫਰ ਕਰੋ ਅਤੇ ਕਮਾਓ' },
  'G1 Bites Credits & Wallet': { hi: 'G1 Bites क्रेडिट और वॉलेट', pa: 'G1 Bites ਕ੍ਰੈਡਿਟ ਅਤੇ ਵਾਲਿਟ' },
  'Favorite Restaurants': { hi: 'पसंदीदा रेस्तरां', pa: 'ਮਨਪਸੰਦ ਰੈਸਟੋਰੈਂਟ' },
  'Dark Mode': { hi: 'डार्क मोड', pa: 'ਡਾਰਕ ਮੋਡ' },
  'Notification Center': { hi: 'सूचना केंद्र', pa: 'ਸੂਚਨਾ ਕੇਂਦਰ' },
  'Help & 24x7 Concierge Support': { hi: 'मदद और 24x7 सहायता', pa: 'ਮਦਦ ਅਤੇ 24x7 ਸਹਾਇਤਾ' },
  'Become a Delivery Partner': { hi: 'डिलीवरी पार्टनर बनें', pa: 'ਡਿਲੀਵਰੀ ਪਾਰਟਨਰ ਬਣੋ' },
  'Log Out': { hi: 'लॉग आउट', pa: 'ਲਾਗ ਆਉਟ' },
  'Log In / Create Account': { hi: 'लॉग इन / नया खाता बनाएं', pa: 'ਲਾਗ ਇਨ / ਖਾਤਾ ਬਣਾਓ' },
  'Log In': { hi: 'लॉग इन', pa: 'ਲਾਗ ਇਨ' },
  'View Cart': { hi: 'कार्ट देखें', pa: 'ਕਾਰਟ ਦੇਖੋ' },
  'Your cart is empty': { hi: 'आपका कार्ट खाली है', pa: 'ਤੁਹਾਡਾ ਕਾਰਟ ਖਾਲੀ ਹੈ' },
  'Your Orders': { hi: 'आपके ऑर्डर', pa: 'ਤੁਹਾਡੇ ਆਰਡਰ' },
  'No orders placed yet': { hi: 'अभी तक कोई ऑर्डर नहीं दिया गया', pa: 'ਅਜੇ ਤੱਕ ਕੋਈ ਆਰਡਰ ਨਹੀਂ ਕੀਤਾ ਗਿਆ' },
  "India's #1 Food App": { hi: 'भारत का #1 फ़ूड ऐप', pa: 'ਭਾਰਤ ਦੀ #1 ਫੂਡ ਐਪ' },
  'Continue with OTP': { hi: 'OTP के साथ जारी रखें', pa: 'OTP ਨਾਲ ਜਾਰੀ ਰੱਖੋ' },
  'Continue with Google': { hi: 'Google के साथ जारी रखें', pa: 'Google ਨਾਲ ਜਾਰੀ ਰੱਖੋ' },
  'Continue with Email': { hi: 'ईमेल के साथ जारी रखें', pa: 'ਈਮੇਲ ਨਾਲ ਜਾਰੀ ਰੱਖੋ' },
  'Continue as Guest Demo Account': { hi: 'गेस्ट डेमो खाते से जारी रखें', pa: 'ਗੈਸਟ ਡੈਮੋ ਖਾਤੇ ਵਜੋਂ ਜਾਰੀ ਰੱਖੋ' },

  // Common Buttons & Labels
  'Cancel': { hi: 'रद्द करें', pa: 'ਰੱਦ ਕਰੋ' },
  'Save': { hi: 'सहेजें', pa: 'ਸੰਭਾਲੋ' },
  'Close': { hi: 'बंद करें', pa: 'ਬੰਦ ਕਰੋ' },
  'Edit': { hi: 'संपादित करें', pa: 'ਸੋਧੋ' },
  'Back to Home': { hi: 'होम पर वापस जाएं', pa: 'ਹੋਮ ਤੇ ਵਾਪਸ ਜਾਓ' },
  'Yes, Log Out': { hi: 'हाँ, लॉग आउट करें', pa: 'ਹਾਂ, ਲਾਗ ਆਉਟ ਕਰੋ' }
};

export function translatePhrase(text: string, lang: AppLanguage): string {
  if (lang === 'en' || !text) return text;
  const trimmed = text.trim();
  const entry = PHRASE_TRANSLATIONS[trimmed];
  if (entry) {
    return text.replace(trimmed, entry[lang]);
  }
  return text;
}
