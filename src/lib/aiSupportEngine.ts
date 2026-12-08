import { Coupon, Order, Restaurant, UserProfile, CartItem } from '../types';
import { COUPONS } from '../data/mockData';
import { PRICING_CONFIG } from '../config/pricing';

export interface VectorDoc {
  id: string;
  category: 'policy' | 'feature' | 'coupon' | 'restaurant' | 'dish' | 'pricing';
  title: string;
  content: string;
  keywords: string[];
  meta?: Record<string, any>;
}

export interface LiveSupportContext {
  isLoggedIn: boolean;
  user: UserProfile;
  currentOrder: Order | null;
  allOrders: Order[];
  cart: CartItem[];
  cartTotal: number;
  selectedRestaurant: Restaurant | null;
  appliedCoupon: Coupon | null;
  walletBalance: number;
  selectedAddress: string;
  restaurants: Restaurant[];
  unreadNotificationCount: number;
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should',
  'can', 'could', 'may', 'might', 'must', 'i', 'me', 'my', 'we', 'our',
  'you', 'your', 'it', 'its', 'they', 'them', 'this', 'that', 'these',
  'those', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from',
  'about', 'into', 'through', 'and', 'or', 'but', 'if', 'not', 'no', 'so',
  'what', 'which', 'who', 'whom', 'when', 'where', 'why', 'how', 'please',
  'hi', 'hello', 'hey', 'tell', 'give', 'show', 'want', 'need'
]);

const SYNONYM_MAP: Record<string, string[]> = {
  order: ['delivery', 'package', 'food', 'track', 'status', 'eta'],
  track: ['where', 'location', 'gps', 'rider', 'status', 'eta'],
  cancel: ['refund', 'abort', 'stop', 'money', 'return'],
  refund: ['cancel', 'wallet', 'money', 'return', 'credit'],
  coupon: ['promo', 'discount', 'offer', 'code', 'deal', 'save'],
  discount: ['coupon', 'promo', 'offer', 'code', 'deal'],
  wallet: ['balance', 'credits', 'money', 'cash', 'passbook'],
  rider: ['delivery', 'partner', 'driver', 'bike', 'job', 'earns'],
  gold: ['membership', 'free', 'delivery', 'vip'],
  veg: ['vegetarian', 'pure', 'green'],
  nonveg: ['non-veg', 'chicken', 'mutton', 'fish', 'egg', 'meat'],
  allergy: ['instructions', 'chef', 'notes', 'spicy', 'onion', 'garlic'],
  cart: ['bag', 'checkout', 'items', 'basket'],
  price: ['cost', 'fee', 'charge', 'gst', 'tax', 'total']
};

function tokenize(text: string): string[] {
  const raw = text
    .toLowerCase()
    .replace(/[^a-z0-9₹\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));

  const expanded: string[] = [...raw];
  for (const token of raw) {
    if (SYNONYM_MAP[token]) {
      expanded.push(...SYNONYM_MAP[token]);
    }
    // Character 3-grams for fuzzy matching (e.g. biryani / biriyani)
    if (token.length >= 4) {
      for (let i = 0; i <= token.length - 3; i++) {
        expanded.push(`_${token.slice(i, i + 3)}`);
      }
    }
  }
  return expanded;
}

function buildStaticWebsiteDocs(): VectorDoc[] {
  const docs: VectorDoc[] = [
    {
      id: 'policy-tracking',
      category: 'policy',
      title: 'Live Order Tracking & Delivery ETA',
      content:
        'G1 Bites provides real-time GPS tracking for active orders. Once placed, orders move through Order Placed -> Restaurant Confirmed -> Chef Preparing Food -> Rider on the Way -> Delivered. You can view live rider location, masked call/chat, and ETA in the Orders tab.',
      keywords: ['order', 'track', 'where', 'gps', 'rider', 'eta', 'status', 'live']
    },
    {
      id: 'policy-cancel-refund',
      category: 'policy',
      title: 'Cancellation & Instant Wallet Refund Policy',
      content:
        'Orders can be cancelled before the restaurant kitchen confirms preparation for an instant 100% refund to your G1 Bites Wallet (or original payment method within 3-5 business days). Once the chef starts preparing food, cancellation is restricted to prevent food waste.',
      keywords: ['cancel', 'refund', 'money', 'return', 'wallet', 'policy']
    },
    {
      id: 'feature-gold',
      category: 'feature',
      title: 'G1 Bites Gold & Free Delivery',
      content:
        'G1 Bites Gold members get 100% free delivery on orders above ₹249, priority 24x7 concierge support, and up to 20% extra discount at participating partner restaurants.',
      keywords: ['gold', 'free', 'delivery', 'membership', 'vip', 'benefits']
    },
    {
      id: 'pricing-fees',
      category: 'pricing',
      title: 'Delivery Fee, GST & Platform Pricing',
      content: `Standard delivery fee is ₹${PRICING_CONFIG.CUSTOMER_DELIVERY_FEE} and platform fee is ₹${PRICING_CONFIG.CUSTOMER_PLATFORM_FEE}. G1 Bites Gold members get free delivery on eligible orders above ₹249. You can also add an optional delivery partner tip at checkout.`,
      keywords: ['fee', 'price', 'gst', 'tax', 'delivery', 'platform', 'charge', 'tip']
    },
    {
      id: 'feature-allergies',
      category: 'feature',
      title: 'Cooking Instructions & Allergies',
      content:
        'You can add custom cooking instructions or allergy notes (such as "Less spicy", "No onions", "Gluten free", or "Extra chutney") while customizing a dish or at checkout.',
      keywords: ['allergy', 'allergies', 'instructions', 'chef', 'spicy', 'notes', 'custom']
    },
    {
      id: 'feature-delivery-partner',
      category: 'feature',
      title: 'Become a G1 Bites Delivery Partner',
      content:
        'Earn up to ₹35,000/month with flexible shifts and insurance as a G1 Bites Delivery Partner. Download the Android Rider App on Google Play: https://play.google.com/store/apps/details?id=com.g1bitess.rider . The iOS App Store app is not available yet.',
      keywords: ['delivery', 'partner', 'rider', 'job', 'playstore', 'appstore', 'android', 'ios', 'earn']
    },
    {
      id: 'feature-roulette-schedule',
      category: 'feature',
      title: 'Craving Roulette, Scheduled Orders & Refer & Earn',
      content:
        'Not sure what to eat? Try Craving Roulette on the Home screen! You can also schedule orders for later on the Cart screen, and invite friends from Profile -> Refer & Earn to get ₹100 wallet credits.',
      keywords: ['roulette', 'schedule', 'refer', 'earn', 'invite', 'wallet', 'credits']
    },
    {
      id: 'policy-account-privacy',
      category: 'policy',
      title: 'Account, Saved Addresses & Privacy',
      content:
        'Manage your saved delivery addresses (Home, Work, Other), dark mode, notifications, and profile details in the Profile tab. You can also view our Privacy Policy, Terms, and Account Deletion options.',
      keywords: ['account', 'profile', 'address', 'privacy', 'delete', 'dark', 'mode']
    }
  ];

  // Index live coupons
  for (const c of COUPONS) {
    docs.push({
      id: `coupon-${c.code}`,
      category: 'coupon',
      title: `Coupon Code: ${c.code}`,
      content: `${c.code}: ${c.description}. Minimum order ₹${c.minOrderValue}.`,
      keywords: ['coupon', 'promo', 'discount', 'offer', 'code', c.code.toLowerCase()],
      meta: c
    });
  }

  return docs;
}

function buildDynamicRestaurantDocs(restaurants: Restaurant[]): VectorDoc[] {
  const docs: VectorDoc[] = [];
  for (const r of restaurants) {
    const allItems = r.categories.flatMap((c) => c.items);
    const topDishes = allItems
      .slice(0, 6)
      .map((i) => `${i.name} (₹${i.price}, ${i.dietary === 'veg' ? 'Veg' : 'Non-Veg'})`)
      .join(', ');

    docs.push({
      id: `rest-${r.id}`,
      category: 'restaurant',
      title: `${r.name} (${r.cuisines.join(', ')})`,
      content: `${r.name} serves ${r.cuisines.join(', ')}. Rating: ${r.rating}★, Prep/Delivery: ~${r.prepTimeMinutes} mins, Cost for two: ₹${r.costForTwo}. ${r.isPureVeg ? 'Pure Veg.' : ''} ${r.offerText ? `Offer: ${r.offerText}.` : ''} Popular dishes: ${topDishes}.`,
      keywords: [
        r.name.toLowerCase(),
        ...r.cuisines.map((c) => c.toLowerCase()),
        ...(r.isPureVeg ? ['veg', 'pure'] : [])
      ],
      meta: { restaurantId: r.id, name: r.name, rating: r.rating, prepTime: r.prepTimeMinutes }
    });

    for (const item of allItems) {
      docs.push({
        id: `dish-${r.id}-${item.id}`,
        category: 'dish',
        title: `${item.name} at ${r.name}`,
        content: `${item.name} (₹${item.price}, ${item.dietary === 'veg' ? 'Veg' : 'Non-Veg'}) from ${r.name} (${r.rating}★). ${item.description || ''}`,
        keywords: [
          item.name.toLowerCase(),
          r.name.toLowerCase(),
          item.dietary,
          ...(item.isBestseller ? ['bestseller', 'popular', 'best'] : [])
        ],
        meta: { restaurantId: r.id, itemName: item.name, price: item.price, restaurantName: r.name }
      });
    }
  }
  return docs;
}

function searchVectorDocs(query: string, docs: VectorDoc[], topK = 3): Array<{ doc: VectorDoc; score: number }> {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return [];

  // Compute IDF across corpus
  const docTokensList = docs.map((d) =>
    tokenize(`${d.title} ${d.content} ${d.keywords.join(' ')}`)
  );
  const df = new Map<string, number>();
  for (const tokens of docTokensList) {
    const unique = new Set(tokens);
    for (const t of unique) {
      df.set(t, (df.get(t) || 0) + 1);
    }
  }

  const N = docs.length || 1;
  const idf = (term: string) => Math.log(1 + N / (1 + (df.get(term) || 0)));

  // Query TF-IDF vector
  const qTf = new Map<string, number>();
  for (const t of qTokens) {
    qTf.set(t, (qTf.get(t) || 0) + 1);
  }
  const qVec = new Map<string, number>();
  let qNorm = 0;
  for (const [term, tf] of qTf.entries()) {
    const w = tf * idf(term);
    qVec.set(term, w);
    qNorm += w * w;
  }
  qNorm = Math.sqrt(qNorm) || 1;

  const scored = docs.map((doc, idx) => {
    const dTokens = docTokensList[idx];
    const dTf = new Map<string, number>();
    for (const t of dTokens) {
      dTf.set(t, (dTf.get(t) || 0) + 1);
    }

    let dot = 0;
    let dNorm = 0;
    for (const [term, tf] of dTf.entries()) {
      const w = tf * idf(term);
      dNorm += w * w;
      if (qVec.has(term)) {
        dot += w * (qVec.get(term) || 0);
      }
    }
    dNorm = Math.sqrt(dNorm) || 1;
    const cosine = dot / (qNorm * dNorm);

    return { doc, score: cosine };
  });

  return scored
    .filter((s) => s.score > 0.04)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

function formatStatusLabel(status: Order['status']): string {
  switch (status) {
    case 'placed':
      return 'Order Placed (waiting for restaurant confirmation)';
    case 'accepted':
      return 'Accepted by Restaurant';
    case 'preparing':
      return 'Chef is Preparing Your Food';
    case 'ready':
      return 'Ready for Rider Pickup';
    case 'rider_assigned':
      return 'Delivery Partner Assigned';
    case 'picked_up':
    case 'out_for_delivery':
      return 'Out for Delivery (Rider on the Way)';
    case 'delivered':
      return 'Delivered';
    case 'cancelled':
    case 'rejected':
    case 'refunded':
      return status.charAt(0).toUpperCase() + status.slice(1);
    default:
      return status;
  }
}

export function generateAiSupportResponse(query: string, ctx: LiveSupportContext): string {
  const lower = query.toLowerCase().trim();

  // 1. Live Order Status / Tracking Intent
  if (
    /\b(order|track|where|status|eta|arriving|arrive|delivery|rider|my food)\b/.test(lower) &&
    !/\b(become|partner|apply|job|playstore|appstore|cancel|refund)\b/.test(lower)
  ) {
    if (!ctx.isLoggedIn) {
      return 'You are not logged in right now. Please log in to your G1 Bites account so I can check your live orders and delivery status.';
    }

    const activeOrder =
      ctx.currentOrder &&
      ctx.currentOrder.status !== 'delivered' &&
      ctx.currentOrder.status !== 'cancelled'
        ? ctx.currentOrder
        : ctx.allOrders.find((o) => o.status !== 'delivered' && o.status !== 'cancelled') || null;

    if (activeOrder) {
      const itemsSummary = activeOrder.items
        .map((i) => `${i.quantity}x ${i.menuItem.name}`)
        .join(', ');
      const riderInfo = activeOrder.rider?.name
        ? `\n• Rider: ${activeOrder.rider.name}${activeOrder.rider.vehicleNumber ? ` (${activeOrder.rider.vehicleNumber})` : ''}`
        : '';
      return `Here is your live order update:\n• Order ID: ${activeOrder.id}\n• Restaurant: ${activeOrder.restaurant.name}\n• Status: ${formatStatusLabel(activeOrder.status)}\n• Items: ${itemsSummary}\n• Total: ₹${activeOrder.totalAmount}${riderInfo}\n\nYou can open Live Tracking from the Orders tab for real-time GPS updates.`;
    }

    if (ctx.allOrders.length === 0) {
      if (ctx.cart.length > 0 && ctx.selectedRestaurant) {
        return `You don't have any active or past orders yet. However, you currently have ${ctx.cart.reduce((s, i) => s + i.quantity, 0)} item(s) worth ₹${ctx.cartTotal} in your cart from ${ctx.selectedRestaurant.name}. Head to the Cart tab whenever you're ready to checkout!`;
      }
      return "You don't have any active or past orders right now. Browse restaurants on the Home screen or ask me for dish recommendations!";
    }

    const latest = ctx.allOrders[0];
    return `You have no active orders in transit right now.\n\nYour most recent order:\n• Order ID: ${latest.id}\n• Restaurant: ${latest.restaurant.name}\n• Status: ${formatStatusLabel(latest.status)}\n• Total: ₹${latest.totalAmount}`;
  }

  // 2. Live Cart Intent
  if (/\b(cart|bag|basket|checkout)\b/.test(lower)) {
    if (ctx.cart.length === 0 || !ctx.selectedRestaurant) {
      return 'Your cart is currently empty. Tell me what you are craving (e.g. "best biryani" or "veg pizza") and I can suggest dishes from our menu!';
    }
    const itemsList = ctx.cart
      .map((c) => `• ${c.quantity}x ${c.menuItem.name} (₹${c.menuItem.price * c.quantity})`)
      .join('\n');
    const couponNote = ctx.appliedCoupon
      ? `\nApplied Coupon: ${ctx.appliedCoupon.code}`
      : '\nTip: Try promo codes G1BITES50, WELCOME, or FREESHIP at checkout!';
    return `Your current cart from ${ctx.selectedRestaurant.name}:\n${itemsList}\n\nCart Subtotal: ₹${ctx.cartTotal}${couponNote}`;
  }

  // 3. Live Wallet / Balance Intent
  if (/\b(wallet|balance|credits|money)\b/.test(lower) && !/\b(refund|cancel)\b/.test(lower)) {
    if (!ctx.isLoggedIn) {
      return 'Please log in to check your G1 Bites Wallet balance and credits.';
    }
    return `Your G1 Bites Wallet balance is ₹${ctx.walletBalance}. You can use your wallet credits at checkout or top up from Profile -> G1 Bites Credits & Wallet.`;
  }

  // 4. Live Address / Location Intent
  if (/\b(address|location|deliver to)\b/.test(lower) && !/\b(restaurant|nearby)\b/.test(lower)) {
    return `Your current selected delivery address is:\n• ${ctx.selectedAddress || 'Not set'}\n\nYou can change or add addresses anytime from the Home header or Profile -> Saved Addresses.`;
  }

  // 5. Cancel / Refund Intent (grounded in live order state)
  if (/\b(cancel|refund)\b/.test(lower)) {
    const activeOrder =
      ctx.currentOrder &&
      ctx.currentOrder.status !== 'delivered' &&
      ctx.currentOrder.status !== 'cancelled'
        ? ctx.currentOrder
        : null;

    if (activeOrder) {
      const canInstantCancel = activeOrder.status === 'placed';
      return canInstantCancel
        ? `Your order ${activeOrder.id} at ${activeOrder.restaurant.name} is still in "Order Placed" status, so it is eligible for cancellation with a 100% instant refund to your G1 Bites Wallet.`
        : `Your order ${activeOrder.id} at ${activeOrder.restaurant.name} is currently "${formatStatusLabel(activeOrder.status)}". Once the kitchen confirms/starts preparation, cancellation is restricted to avoid food waste.`;
    }
    return 'You currently have no active order to cancel. In general, orders can be cancelled before kitchen confirmation for an instant 100% refund to your G1 Bites Wallet.';
  }

  // 6. Coupons / Offers Intent (grounded in live COUPONS)
  if (/\b(coupon|coupons|promo|discount|offer|offers|deal|deals)\b/.test(lower)) {
    const couponLines = COUPONS.map(
      (c) => `• ${c.code}: ${c.description} (Min order ₹${c.minOrderValue})`
    ).join('\n');
    return `Here are the active G1 Bites promo codes you can apply on the Cart screen:\n${couponLines}`;
  }

  // 7. Vector Search across Website Knowledge Base + Live Restaurants & Dishes
  const corpus: VectorDoc[] = [
    ...buildStaticWebsiteDocs(),
    ...buildDynamicRestaurantDocs(ctx.restaurants)
  ];

  const results = searchVectorDocs(query, corpus, 3);

  if (results.length > 0) {
    const top = results[0];
    if (top.doc.category === 'dish' || top.doc.category === 'restaurant') {
      const matches = results
        .filter((r) => r.doc.category === 'dish' || r.doc.category === 'restaurant')
        .map((r) => `• ${r.doc.content}`)
        .join('\n');
      return `Here is what I found on G1 Bites:\n${matches}`;
    }

    if (results.length === 1 || results[0].score > results[1].score * 1.35) {
      return top.doc.content;
    }

    return `${results[0].doc.content}\n\nRelated info:\n• ${results[1].doc.content}`;
  }

  // 8. Honest Fallback with Live Snapshot
  const activeCount = ctx.allOrders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;
  return `I'm the G1 Bites AI Concierge. I couldn't find an exact match for "${query}", but I can help you with:\n• Live order tracking (${activeCount} active order${activeCount === 1 ? '' : 's'})\n• Menu & restaurant recommendations (${ctx.restaurants.length} restaurants live)\n• Promo codes & wallet balance\n• Cancellations, refunds & delivery partner info\n\nTry asking "Where is my order?", "Best biryani", or "Discount coupons"!`;
}
