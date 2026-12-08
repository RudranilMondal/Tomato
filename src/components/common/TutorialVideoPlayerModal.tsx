import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  SkipForward,
  SkipBack,
  Video,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { useTomattto } from '../../context/TomatttoContext';
import { AppLanguage } from '../../lib/i18n';

interface TutorialScene {
  title: Record<AppLanguage, string>;
  narration: Record<AppLanguage, string>;
  badge: string;
  emoji: string;
  highlight: string;
}

interface TutorialVideo {
  id: string;
  role: 'rider' | 'customer';
  durationLabel: string;
  title: Record<AppLanguage, string>;
  subtitle: Record<AppLanguage, string>;
  scenes: TutorialScene[];
}

const TUTORIAL_VIDEOS: TutorialVideo[] = [
  // Rider Tutorials
  {
    id: 'rider-accept',
    role: 'rider',
    durationLabel: '0:24',
    title: {
      en: 'Going Online & Accepting Orders',
      hi: 'ऑनलाइन जाना और ऑर्डर स्वीकार करना',
      pa: 'ਆਨਲਾਈਨ ਜਾਣਾ ਅਤੇ ਆਰਡਰ ਸਵੀਕਾਰ ਕਰਨਾ'
    },
    subtitle: {
      en: 'Start your shift and accept nearby deliveries',
      hi: 'अपनी शिफ्ट शुरू करें और पास के ऑर्डर स्वीकार करें',
      pa: 'ਆਪਣੀ ਸ਼ਿਫਟ ਸ਼ੁਰੂ ਕਰੋ ਅਤੇ ਨੇੜਲੀਆਂ ਡਿਲੀਵਰੀਆਂ ਸਵੀਕਾਰ ਕਰੋ'
    },
    scenes: [
      {
        badge: 'STEP 1',
        emoji: '🟢',
        highlight: 'ON DUTY Toggle',
        title: { en: 'Switch to ON DUTY', hi: 'ON DUTY चालू करें', pa: 'ON DUTY ਚਾਲੂ ਕਰੋ' },
        narration: {
          en: 'Tap the Duty toggle in the top bar or menu drawer to go online and start receiving nearby pickup requests.',
          hi: 'पास के पिकअप अनुरोध प्राप्त करने के लिए ऊपर बार या मेनू ड्रॉअर में ड्यूटी टॉगल को ON DUTY पर करें।',
          pa: 'ਨੇੜਲੇ ਪਿਕਅੱਪ ਆਰਡਰ ਪ੍ਰਾਪਤ ਕਰਨ ਲਈ ਉੱਪਰ ਬਾਰ ਜਾਂ ਮੀਨੂ ਵਿੱਚ ਡਿਊਟੀ ਟੌਗਲ ਨੂੰ ON DUTY ਕਰੋ।'
        }
      },
      {
        badge: 'STEP 2',
        emoji: '📍',
        highlight: 'Demand Hotspots',
        title: { en: 'Check Demand Hotspots', hi: 'डिमांड हॉटस्पॉट देखें', pa: 'ਡਿਮਾਂਡ ਹੌਟਸਪੌਟ ਦੇਖੋ' },
        narration: {
          en: 'View live surge zones on your dashboard to position yourself near high-order restaurants.',
          hi: 'अधिक ऑर्डर वाले रेस्तरां के पास रहने के लिए अपने डैशबोर्ड पर लाइव सर्ज ज़ोन देखें।',
          pa: 'ਵੱਧ ਆਰਡਰ ਵਾਲੇ ਰੈਸਟੋਰੈਂਟਾਂ ਦੇ ਨੇੜੇ ਰਹਿਣ ਲਈ ਆਪਣੇ ਡੈਸ਼ਬੋਰਡ ਤੇ ਲਾਈਵ ਸਰਜ ਜ਼ੋਨ ਦੇਖੋ।'
        }
      },
      {
        badge: 'STEP 3',
        emoji: '💰',
        highlight: 'Payout Preview',
        title: { en: 'Review Payout & Distance', hi: 'कमाई और दूरी जांचें', pa: 'ਕਮਾਈ ਅਤੇ ਦੂਰੀ ਦੇਖੋ' },
        narration: {
          en: 'Open Ride Requests to see exact base pay, distance pay, surge bonus, and customer tip before accepting.',
          hi: 'स्वीकार करने से पहले बेस पे, दूरी भुगतान, सर्ज बोनस और टिप देखने के लिए राइड अनुरोध खोलें।',
          pa: 'ਸਵੀਕਾਰ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਬੇਸ ਪੇ, ਦੂਰੀ ਭੁਗਤਾਨ, ਸਰਜ ਬੋਨਸ ਅਤੇ ਟਿਪ ਦੇਖਣ ਲਈ ਰਾਈਡ ਬੇਨਤੀਆਂ ਖੋਲ੍ਹੋ।'
        }
      },
      {
        badge: 'STEP 4',
        emoji: '✅',
        highlight: 'Accept Delivery',
        title: { en: 'Tap Accept Delivery', hi: 'डिलीवरी स्वीकार करें', pa: 'ਡਿਲੀਵਰੀ ਸਵੀਕਾਰ ਕਰੋ' },
        narration: {
          en: 'Tap Accept Delivery to lock the order and jump straight into turn-by-turn navigation.',
          hi: 'ऑर्डर लॉक करने और नेविगेशन शुरू करने के लिए डिलीवरी स्वीकार करें पर टैप करें।',
          pa: 'ਆਰਡਰ ਲੌਕ ਕਰਨ ਅਤੇ ਨੈਵੀਗੇਸ਼ਨ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਡਿਲੀਵਰੀ ਸਵੀਕਾਰ ਕਰੋ ਤੇ ਟੈਪ ਕਰੋ।'
        }
      }
    ]
  },
  {
    id: 'rider-delivery-flow',
    role: 'rider',
    durationLabel: '0:24',
    title: {
      en: '4-Step Delivery & OTP Verification',
      hi: '4-चरणीय डिलीवरी और OTP सत्यापन',
      pa: '4-ਪੜਾਵੀ ਡਿਲੀਵਰੀ ਅਤੇ OTP ਤਸਦੀਕ'
    },
    subtitle: {
      en: 'From restaurant pickup to doorstep handoff',
      hi: 'रेस्तरां पिकअप से ग्राहक के दरवाजे तक',
      pa: 'ਰੈਸਟੋਰੈਂਟ ਪਿਕਅੱਪ ਤੋਂ ਗਾਹਕ ਦੇ ਦਰਵਾਜ਼ੇ ਤੱਕ'
    },
    scenes: [
      {
        badge: 'STEP 1',
        emoji: '🏪',
        highlight: 'Arrived at Restaurant',
        title: { en: 'Reach the Kitchen', hi: 'रेस्तरां पहुंचें', pa: 'ਰੈਸਟੋਰੈਂਟ ਪਹੁੰਚੋ' },
        narration: {
          en: 'Use the Route Map to reach the restaurant, then tap Arrived at Restaurant.',
          hi: 'रेस्तरां पहुंचने के लिए रूट मैप का उपयोग करें, फिर रेस्तरां पहुंच गए पर टैप करें।',
          pa: 'ਰੈਸਟੋਰੈਂਟ ਪਹੁੰਚਣ ਲਈ ਰੂਟ ਮੈਪ ਵਰਤੋ, ਫਿਰ ਰੈਸਟੋਰੈਂਟ ਪਹੁੰਚ ਗਏ ਤੇ ਟੈਪ ਕਰੋ।'
        }
      },
      {
        badge: 'STEP 2',
        emoji: '🛍️',
        highlight: 'Verify Pickup',
        title: { en: 'Collect Sealed Order', hi: 'सील्ड ऑर्डर प्राप्त करें', pa: 'ਸੀਲਬੰਦ ਆਰਡਰ ਲਓ' },
        narration: {
          en: 'Verify the order items with the chef, collect the bag, and tap Verify Pickup.',
          hi: 'शेफ के साथ आइटम जांचें, बैग लें और पिकअप सत्यापित करें पर टैप करें।',
          pa: 'ਸ਼ੈੱਫ ਨਾਲ ਆਈਟਮਾਂ ਚੈੱਕ ਕਰੋ, ਬੈਗ ਲਓ ਅਤੇ ਪਿਕਅੱਪ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ ਤੇ ਟੈਪ ਕਰੋ।'
        }
      },
      {
        badge: 'STEP 3',
        emoji: '🛵',
        highlight: 'Out for Delivery',
        title: { en: 'Navigate to Customer', hi: 'ग्राहक के पते पर जाएं', pa: 'ਗਾਹਕ ਦੇ ਪਤੇ ਤੇ ਜਾਓ' },
        narration: {
          en: 'Follow live GPS to the customer address and tap Arrived at Customer upon reaching.',
          hi: 'ग्राहक के पते पर पहुंचने के लिए लाइव GPS का पालन करें और पहुंचने पर टैप करें।',
          pa: 'ਗਾਹਕ ਦੇ ਪਤੇ ਤੇ ਪਹੁੰਚਣ ਲਈ ਲਾਈਵ GPS ਦੀ ਪਾਲਣਾ ਕਰੋ ਅਤੇ ਪਹੁੰਚਣ ਤੇ ਟੈਪ ਕਰੋ।'
        }
      },
      {
        badge: 'STEP 4',
        emoji: '🔐',
        highlight: '4-Digit Delivery OTP',
        title: { en: 'Complete with OTP', hi: 'OTP से डिलीवरी पूरी करें', pa: 'OTP ਨਾਲ ਡਿਲੀਵਰੀ ਪੂਰੀ ਕਰੋ' },
        narration: {
          en: 'Enter the 4-digit OTP from the customer to complete delivery and credit earnings instantly.',
          hi: 'डिलीवरी पूरी करने और तुरंत कमाई जोड़ने के लिए ग्राहक से मिला 4-अंकीय OTP दर्ज करें।',
          pa: 'ਡਿਲੀਵਰੀ ਪੂਰੀ ਕਰਨ ਅਤੇ ਤੁਰੰਤ ਕਮਾਈ ਜੋੜਨ ਲਈ ਗਾਹਕ ਤੋਂ ਮਿਲਿਆ 4-ਅੰਕੀ OTP ਦਰਜ ਕਰੋ।'
        }
      }
    ]
  },
  {
    id: 'rider-id-tickets',
    role: 'rider',
    durationLabel: '0:24',
    title: {
      en: 'Virtual ID Card & Support Tickets',
      hi: 'वर्चुअल आईडी कार्ड और सहायता टिकट',
      pa: 'ਵਰਚੁਅਲ ਆਈਡੀ ਕਾਰਡ ਅਤੇ ਸਹਾਇਤਾ ਟਿਕਟਾਂ'
    },
    subtitle: {
      en: 'Show live ID at pickups and raise issues to Admin',
      hi: 'पिकअप पर लाइव आईडी दिखाएं और एडमिन को टिकट भेजें',
      pa: 'ਪਿਕਅੱਪ ਤੇ ਲਾਈਵ ਆਈਡੀ ਦਿਖਾਓ ਅਤੇ ਐਡਮਿਨ ਨੂੰ ਟਿਕਟ ਭੇਜੋ'
    },
    scenes: [
      {
        badge: 'STEP 1',
        emoji: '🪪',
        highlight: 'Virtual ID Card',
        title: { en: 'Open Virtual ID Card', hi: 'वर्चुअल आईडी कार्ड खोलें', pa: 'ਵਰਚੁਅਲ ਆਈਡੀ ਕਾਰਡ ਖੋਲ੍ਹੋ' },
        narration: {
          en: 'Open the side drawer and tap Virtual ID Card to show your verified badge, QR code, and live clock.',
          hi: 'अपना सत्यापित बैज, QR कोड और लाइव घड़ी दिखाने के लिए ड्रॉअर से वर्चुअल आईडी कार्ड खोलें।',
          pa: 'ਆਪਣਾ ਤਸਦੀਕਸ਼ੁਦਾ ਬੈਜ, QR ਕੋਡ ਅਤੇ ਲਾਈਵ ਘੜੀ ਦਿਖਾਉਣ ਲਈ ਡ੍ਰਾਅਰ ਤੋਂ ਵਰਚੁਅਲ ਆਈਡੀ ਕਾਰਡ ਖੋਲ੍ਹੋ।'
        }
      },
      {
        badge: 'STEP 2',
        emoji: '🎫',
        highlight: 'Raise Ticket',
        title: { en: 'Raise a Support Ticket', hi: 'सहायता टिकट बनाएं', pa: 'ਸਹਾਇਤਾ ਟਿਕਟ ਬਣਾਓ' },
        narration: {
          en: 'Go to Support & Help, tap Raise Ticket, select category and priority, and describe your issue.',
          hi: 'सहायता और मदद में जाएं, टिकट बनाएं पर टैप करें, श्रेणी चुनें और अपनी समस्या लिखें।',
          pa: 'ਸਹਾਇਤਾ ਅਤੇ ਮਦਦ ਵਿੱਚ ਜਾਓ, ਟਿਕਟ ਬਣਾਓ ਤੇ ਟੈਪ ਕਰੋ, ਸ਼੍ਰੇਣੀ ਚੁਣੋ ਅਤੇ ਸਮੱਸਿਆ ਲਿਖੋ।'
        }
      },
      {
        badge: 'STEP 3',
        emoji: '💬',
        highlight: 'Admin Live Reply',
        title: { en: 'Track Admin Resolution', hi: 'एडमिन का जवाब देखें', pa: 'ਐਡਮਿਨ ਦਾ ਜਵਾਬ ਦੇਖੋ' },
        narration: {
          en: 'Our Admin Fleet Ops team reviews your ticket, updates status, and replies directly in your ticket thread.',
          hi: 'हमारी एडमिन टीम आपके टिकट की समीक्षा करती है और सीधे टिकट थ्रेड में जवाब देती है।',
          pa: 'ਸਾਡੀ ਐਡਮਿਨ ਟੀਮ ਤੁਹਾਡੀ ਟਿਕਟ ਦੀ ਸਮੀਖਿਆ ਕਰਦੀ ਹੈ ਅਤੇ ਸਿੱਧਾ ਟਿਕਟ ਥ੍ਰੈੱਡ ਵਿੱਚ ਜਵਾਬ ਦਿੰਦੀ ਹੈ।'
        }
      }
    ]
  },

  // Customer Tutorials
  {
    id: 'customer-ordering',
    role: 'customer',
    durationLabel: '0:24',
    title: {
      en: 'How to Browse, Customize & Order',
      hi: 'खाना खोजें, कस्टमाइज़ करें और ऑर्डर करें',
      pa: 'ਖਾਣਾ ਲੱਭੋ, ਕਸਟਮਾਈਜ਼ ਕਰੋ ਅਤੇ ਆਰਡਰ ਕਰੋ'
    },
    subtitle: {
      en: 'Quick guide to ordering your favorite meals',
      hi: 'अपना पसंदीदा भोजन ऑर्डर करने की आसान गाइड',
      pa: 'ਆਪਣਾ ਮਨਪਸੰਦ ਭੋਜਨ ਆਰਡਰ ਕਰਨ ਦੀ ਆਸਾਨ ਗਾਈਡ'
    },
    scenes: [
      {
        badge: 'STEP 1',
        emoji: '📍',
        highlight: 'Delivery Location',
        title: { en: 'Set Your Delivery Address', hi: 'डिलीवरी पता चुनें', pa: 'ਡਿਲੀਵਰੀ ਪਤਾ ਚੁਣੋ' },
        narration: {
          en: 'Tap the address bar at the top of the Home screen to set or detect your exact delivery location.',
          hi: 'अपना सटीक डिलीवरी पता चुनने के लिए होम स्क्रीन के ऊपर एड्रेस बार पर टैप करें।',
          pa: 'ਆਪਣਾ ਸਹੀ ਡਿਲੀਵਰੀ ਪਤਾ ਚੁਣਨ ਲਈ ਹੋਮ ਸਕ੍ਰੀਨ ਦੇ ਉੱਪਰ ਐਡਰੈੱਸ ਬਾਰ ਤੇ ਟੈਪ ਕਰੋ।'
        }
      },
      {
        badge: 'STEP 2',
        emoji: '🍛',
        highlight: 'Veg / Non-Veg & Search',
        title: { en: 'Filter & Search Dishes', hi: 'फ़िल्टर और सर्च करें', pa: 'ਫਿਲਟਰ ਅਤੇ ਸਰਚ ਕਰੋ' },
        narration: {
          en: 'Use Veg/Non-Veg filters, cuisine rails, or Voice Search to find your favorite dishes fast.',
          hi: 'अपनी पसंदीदा डिश जल्दी खोजने के लिए वेज/नॉन-वेज फ़िल्टर या वॉइस सर्च का उपयोग करें।',
          pa: 'ਆਪਣੀ ਮਨਪਸੰਦ ਡਿਸ਼ ਜਲਦੀ ਲੱਭਣ ਲਈ ਵੈੱਜ/ਨਾਨ-ਵੈੱਜ ਫਿਲਟਰ ਜਾਂ ਵੌਇਸ ਸਰਚ ਵਰਤੋ।'
        }
      },
      {
        badge: 'STEP 3',
        emoji: '🛒',
        highlight: 'Coupons & Cart',
        title: { en: 'Apply Coupons & Checkout', hi: 'कूपन लगाएं और चेकआउट करें', pa: 'ਕੂਪਨ ਲਗਾਓ ਅਤੇ ਚੈੱਕਆਉਟ ਕਰੋ' },
        narration: {
          en: 'Customize portions, add chef notes, apply promo codes like G1BITES50, and pay securely.',
          hi: 'मात्रा चुनें, शेफ नोट्स जोड़ें, G1BITES50 जैसा कूपन लगाएं और सुरक्षित भुगतान करें।',
          pa: 'ਮਾਤਰਾ ਚੁਣੋ, ਸ਼ੈੱਫ ਨੋਟਸ ਜੋੜੋ, G1BITES50 ਵਰਗਾ ਕੂਪਨ ਲਗਾਓ ਅਤੇ ਸੁਰੱਖਿਅਤ ਭੁਗਤਾਨ ਕਰੋ।'
        }
      },
      {
        badge: 'STEP 4',
        emoji: '🛵',
        highlight: 'Live GPS Tracking',
        title: { en: 'Track Rider Live', hi: 'राइडर को लाइव ट्रैक करें', pa: 'ਰਾਈਡਰ ਨੂੰ ਲਾਈਵ ਟ੍ਰੈਕ ਕਰੋ' },
        narration: {
          en: 'Watch kitchen prep, live rider GPS, and share your 4-digit OTP at the doorstep.',
          hi: 'किचन की तैयारी और लाइव राइडर GPS देखें, और दरवाजे पर अपना 4-अंकीय OTP साझा करें।',
          pa: 'ਰਸੋਈ ਦੀ ਤਿਆਰੀ ਅਤੇ ਲਾਈਵ ਰਾਈਡਰ GPS ਦੇਖੋ, ਅਤੇ ਦਰਵਾਜ਼ੇ ਤੇ ਆਪਣਾ 4-ਅੰਕੀ OTP ਸਾਂਝਾ ਕਰੋ।'
        }
      }
    ]
  },
  {
    id: 'customer-ai-features',
    role: 'customer',
    durationLabel: '0:18',
    title: {
      en: 'AI Concierge, Roulette & Languages',
      hi: 'AI असिस्टेंट, रूलेट और भाषाएं',
      pa: 'AI ਸਹਾਇਕ, ਰੂਲੇਟ ਅਤੇ ਭਾਸ਼ਾਵਾਂ'
    },
    subtitle: {
      en: 'Smart features built into G1 Bites',
      hi: 'G1 Bites की स्मार्ट सुविधाएं',
      pa: 'G1 Bites ਦੀਆਂ ਸਮਾਰਟ ਸਹੂਲਤਾਂ'
    },
    scenes: [
      {
        badge: 'TIP 1',
        emoji: '🎡',
        highlight: 'Craving Roulette',
        title: { en: 'Spin Craving Roulette', hi: 'क्रेविंग रूलेट घुमाएं', pa: 'ਕ੍ਰੇਵਿੰਗ ਰੂਲੇਟ ਘੁਮਾਓ' },
        narration: {
          en: 'Undecided? Tap Craving Roulette on Home to get an instant personalized dish recommendation.',
          hi: 'तय नहीं कर पा रहे? तुरंत डिश सुझाव पाने के लिए होम पर क्रेविंग रूलेट पर टैप करें।',
          pa: 'ਫੈਸਲਾ ਨਹੀਂ ਕਰ ਪਾ ਰਹੇ? ਤੁਰੰਤ ਡਿਸ਼ ਸੁਝਾਅ ਲੈਣ ਲਈ ਹੋਮ ਤੇ ਕ੍ਰੇਵਿੰਗ ਰੂਲੇਟ ਤੇ ਟੈਪ ਕਰੋ।'
        }
      },
      {
        badge: 'TIP 2',
        emoji: '🤖',
        highlight: '24x7 AI Concierge',
        title: { en: 'Ask AI About Live Orders', hi: 'लाइव ऑर्डर के बारे में AI से पूछें', pa: 'ਲਾਈਵ ਆਰਡਰ ਬਾਰੇ AI ਤੋਂ ਪੁੱਛੋ' },
        narration: {
          en: 'Open Profile -> Help & Support Chat to ask our AI bot about your live order, cart, wallet, or menu.',
          hi: 'अपने लाइव ऑर्डर, कार्ट, वॉलेट या मेनू के बारे में पूछने के लिए AI चैट खोलें।',
          pa: 'ਆਪਣੇ ਲਾਈਵ ਆਰਡਰ, ਕਾਰਟ, ਵਾਲਿਟ ਜਾਂ ਮੀਨੂ ਬਾਰੇ ਪੁੱਛਣ ਲਈ AI ਚੈਟ ਖੋਲ੍ਹੋ।'
        }
      },
      {
        badge: 'TIP 3',
        emoji: '🌐',
        highlight: 'English • हिन्दी • ਪੰਜਾਬੀ',
        title: { en: 'Switch Language Anytime', hi: 'कभी भी भाषा बदलें', pa: 'ਕਿਸੇ ਵੀ ਸਮੇਂ ਭਾਸ਼ਾ ਬਦਲੋ' },
        narration: {
          en: 'Switch between English, Hindi, and Punjabi anytime from your Profile settings.',
          hi: 'अपनी प्रोफ़ाइल सेटिंग से कभी भी English, हिन्दी और ਪੰਜਾਬੀ के बीच बदलें।',
          pa: 'ਆਪਣੀ ਪ੍ਰੋਫਾਈਲ ਸੈਟਿੰਗ ਤੋਂ ਕਿਸੇ ਵੀ ਸਮੇਂ English, हिन्दी ਅਤੇ ਪੰਜਾਬੀ ਵਿੱਚ ਬਦਲੋ।'
        }
      }
    ]
  }
];

interface TutorialVideoPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  role: 'rider' | 'customer';
}

export const TutorialVideoPlayerModal: React.FC<TutorialVideoPlayerModalProps> = ({
  isOpen,
  onClose,
  role
}) => {
  const { language } = useTomattto();
  const videos = TUTORIAL_VIDEOS.filter((v) => v.role === role);

  const [selectedVideoId, setSelectedVideoId] = useState<string>(videos[0]?.id || '');
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeVideo = videos.find((v) => v.id === selectedVideoId) || videos[0];
  const activeScene = activeVideo?.scenes[sceneIndex] || activeVideo?.scenes[0];

  // Stop speech synthesis on close or unmount
  const stopVoice = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopVoice();
      return;
    }
    setSceneIndex(0);
    setIsPlaying(true);
    return () => stopVoice();
  }, [isOpen, selectedVideoId]);

  // Speak scene narration + auto-advance every 6 seconds when playing
  useEffect(() => {
    if (!isOpen || !activeVideo || !activeScene) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    stopVoice();
    if (isPlaying) {
      if (!isMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const utter = new SpeechSynthesisUtterance(activeScene.narration[language]);
          utter.lang = language === 'hi' ? 'hi-IN' : language === 'pa' ? 'pa-IN' : 'en-IN';
          utter.rate = 0.98;
          window.speechSynthesis.speak(utter);
        } catch {}
      }

      timerRef.current = setTimeout(() => {
        if (sceneIndex < activeVideo.scenes.length - 1) {
          setSceneIndex((i) => i + 1);
        } else {
          setIsPlaying(false);
        }
      }, 6000);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isOpen, activeVideo, activeScene, sceneIndex, isPlaying, isMuted, language]);

  if (!isOpen || !activeVideo || !activeScene) return null;

  const progressPct = ((sceneIndex + 1) / activeVideo.scenes.length) * 100;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(6px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={() => {
        stopVoice();
        onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          maxHeight: '90dvh',
          backgroundColor: 'var(--color-surface)',
          borderRadius: '20px',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '14px 16px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: 'var(--color-primary-light)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Video size={17} />
            </div>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>
                AI Video Tutorials
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: 0 }}>
                Interactive step-by-step platform guide
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopVoice();
              onClose();
            }}
            style={{
              padding: '6px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-surface-muted)',
              color: 'var(--color-text-main)',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Animated AI Video Stage */}
          <div
            style={{
              borderRadius: '16px',
              overflow: 'hidden',
              background: 'linear-gradient(135deg, #1E1E24 0%, #2D1B4E 100%)',
              color: '#FFFFFF',
              border: '1px solid rgba(255,255,255,0.12)',
              boxShadow: '0 10px 28px rgba(0,0,0,0.28)'
            }}
          >
            {/* Stage Visual */}
            <div style={{ padding: '22px 18px 18px', minHeight: '210px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    padding: '3px 9px',
                    borderRadius: '999px',
                    backgroundColor: 'var(--color-primary)',
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Sparkles size={11} />
                  <span>{activeScene.badge}</span>
                </span>
                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.75)', fontWeight: 700 }}>
                  {sceneIndex + 1} / {activeVideo.scenes.length}
                </span>
              </div>

              <div style={{ textAlign: 'center', padding: '6px 0' }}>
                <div style={{ fontSize: '42px', marginBottom: '8px' }}>{activeScene.emoji}</div>
                <div
                  style={{
                    display: 'inline-block',
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '3px 10px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(255,255,255,0.14)',
                    color: '#FDE68A',
                    marginBottom: '8px'
                  }}
                >
                  {activeScene.highlight}
                </div>
                <h4 style={{ fontSize: '17px', fontWeight: 800, margin: '0 0 6px', color: '#FFFFFF' }}>
                  {activeScene.title[language]}
                </h4>
                <p style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.88)', margin: 0, lineHeight: 1.45 }}>
                  {activeScene.narration[language]}
                </p>
              </div>

              {/* Progress Bar */}
              <div style={{ width: '100%', height: '4px', borderRadius: '999px', backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${progressPct}%`,
                    height: '100%',
                    backgroundColor: '#FFFFFF',
                    transition: 'width 0.3s ease'
                  }}
                />
              </div>
            </div>

            {/* Video Controls Bar */}
            <div
              style={{
                padding: '10px 14px',
                backgroundColor: 'rgba(0,0,0,0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setSceneIndex((i) => Math.max(0, i - 1))}
                  disabled={sceneIndex === 0}
                  style={{ color: '#FFFFFF', opacity: sceneIndex === 0 ? 0.4 : 1, padding: '4px', cursor: 'pointer' }}
                >
                  <SkipBack size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isPlaying && sceneIndex === activeVideo.scenes.length - 1) {
                      setSceneIndex(0);
                    }
                    setIsPlaying((p) => !p);
                  }}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-primary)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                </button>
                <button
                  type="button"
                  onClick={() => setSceneIndex((i) => Math.min(activeVideo.scenes.length - 1, i + 1))}
                  disabled={sceneIndex === activeVideo.scenes.length - 1}
                  style={{ color: '#FFFFFF', opacity: sceneIndex === activeVideo.scenes.length - 1 ? 0.4 : 1, padding: '4px', cursor: 'pointer' }}
                >
                  <SkipForward size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSceneIndex(0);
                    setIsPlaying(true);
                  }}
                  style={{ color: '#FFFFFF', padding: '4px', cursor: 'pointer' }}
                  title="Replay"
                >
                  <RotateCcw size={15} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  padding: '5px 10px',
                  borderRadius: '999px',
                  cursor: 'pointer'
                }}
              >
                {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                <span>{isMuted ? 'Muted' : 'AI Voice'}</span>
              </button>
            </div>
          </div>

          {/* Playlist */}
          <div>
            <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
              All Video Guides ({videos.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {videos.map((vid) => {
                const selected = vid.id === activeVideo.id;
                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => {
                      setSelectedVideoId(vid.id);
                      setSceneIndex(0);
                      setIsPlaying(true);
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '11px 12px',
                      borderRadius: '12px',
                      backgroundColor: selected ? 'var(--color-primary-light)' : 'var(--color-surface-muted)',
                      border: selected ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-text-main)' }}>
                        {vid.title[language]}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                        {vid.subtitle[language]}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                        {vid.durationLabel}
                      </span>
                      {selected ? (
                        <CheckCircle2 size={16} color="var(--color-primary)" />
                      ) : (
                        <Play size={15} color="var(--color-primary)" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
