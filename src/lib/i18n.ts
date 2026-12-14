// Centralised Khmer/English strings. Khmer: line-height 1.7, no letter-spacing.
// This is the single source of truth for UI text: every visible label on the
// shop pages comes from t(locale) so the header language button actually
// changes the page. Prices, auth, RBAC and payment logic are untouched.
export type Locale = "KM" | "EN";

export const LOCALE_COOKIE = "nikey-locale";

/** Signed-in users win (their saved locale); guests use the cookie; default EN. */
export function resolveLocale(userLocale?: string | null, cookieValue?: string | null): Locale {
  if (userLocale === "KM" || userLocale === "EN") return userLocale;
  return cookieValue === "KM" ? "KM" : "EN";
}

export const t = (locale: Locale) => {
  const km = locale === "KM";
  return {
    // Announcement bar
    announcement: km
      ? "ដឹកជញ្ជូនឥតគិតថ្លៃលើការបញ្ជាទិញលើស $75 · លេខកូដ WELCOME10 = បញ្ចុះតម្លៃ 10%"
      : "Free standard delivery on orders over $75 · Code WELCOME10 = 10% off",
    // Header
    signIn: km ? "ចូលប្រើ" : "Sign in",
    signOut: km ? "ចេញពីគណនី" : "Sign out",
    dashboard: km ? "ផ្ទាំងគ្រប់គ្រង" : "Dashboard",
    searchProducts: km ? "ស្វែងរកផលិតផល" : "Search products",
    wishlist: km ? "បញ្ជីចង់បាន" : "Wishlist",
    bag: km ? "កន្ត្រក" : "Bag",
    allProducts: km ? "ផលិតផលទាំងអស់" : "All products",
    myAccount: km ? "គណនីរបស់ខ្ញុំ" : "My account",
    myOrders: km ? "ការបញ្ជាទិញរបស់ខ្ញុំ" : "My orders",
    close: km ? "បិទ" : "Close",
    switchLanguage: km ? "ប្តូរទៅភាសាអង់គ្លេស" : "Switch to Khmer",
    languageSaved: km ? "ភាសា ខ្មែរ" : "Language: English",
    // Hero
    heroTitleA: km ? "ស្លៀកពាក់ឱ្យទាន់សម័យ។" : "Dress sharp.",
    heroTitleB: km ? "ធ្វើដំណើរឱ្យលឿន។" : "Move fast.",
    heroSubtitle: km
      ? "សម្លៀកបំពាក់ ស្បែកជើងកីឡា ស្បែកជើងកវែង និងគ្រឿងបន្លាស់ — ដឹកជញ្ជូនទូទាំងប្រទេសកម្ពុជា។ ទូទាត់ជាសាច់ប្រាក់ពេលទទួលទំនិញ ឬតាម KHQR, ACLEDA ឬកាត — ការទូទាត់តាមអនឡាញត្រូវបានផ្ទៀងផ្ទាត់ដោយបុគ្គលិករបស់យើង។"
      : "Clothing, sneakers, boots and accessories — delivered across Cambodia. Pay cash on delivery, or by KHQR, ACLEDA or card — online payments are verified by our staff.",
    shopNow: km ? "ទិញឥឡូវនេះ" : "Shop now",
    trackOrder: km ? "តាមដានការបញ្ជាទិញ" : "Track order",
    // Home sections
    featured: km ? "ផលិតផលពិសេស" : "Featured collection",
    noFeatured: km ? "មិនទាន់មានផលិតផលពិសេសទេ — សូមមើលហាងទាំងមូលខាងក្រោម។" : "No featured products yet — browse the full shop below.",
    shopByCategory: km ? "ទិញតាមប្រភេទ" : "Shop by category",
    newArrivals: km ? "ផលិតផលថ្មី" : "New arrivals",
    noArrivals: km ? "មិនទាន់មានផលិតផលថ្មីទេ។" : "No new arrivals yet.",
    // Running showcase — all items run across the screen, one loop = 30s.
    runningShowcaseTitle: km ? "ផលិតផលទាំងអស់ · រត់បង្ហាញ" : "All products · running",
    runningShowcaseText: km ? "ផលិតផលទាំងអស់រត់ឆ្លងកាត់អេក្រង់ — ចុចលើទំនិញណាមួយដើម្បីមើលវា។" : "Every item runs across the screen — tap one to see it.",
    products: km ? "ផលិតផល" : "products",
    freeDeliveryTitle: km ? "ដឹកជញ្ជូនឥតគិតថ្លៃលើស $75" : "Free delivery over $75",
    freeDeliveryText: km ? "ដឹកជញ្ជូនស្តង់ដារឥតគិតថ្លៃលើការបញ្ជាទិញលើស $75 បើមិនដូច្នេះ $2.50។" : "Standard delivery is free on orders over $75, otherwise $2.50.",
    payYourWayTitle: km ? "ទូទាត់តាមចិត្តអ្នក" : "Pay your way",
    payYourWayText: km ? "ទូទាត់ជាសាច់ប្រាក់ពេលទទួលទំនិញ, KHQR, ABA, ACLEDA ឬកាត — ផ្ទៀងផ្ទាត់ដោយបុគ្គលិក។" : "Cash on delivery, KHQR, ABA, ACLEDA or card — staff-verified.",
    promoTitle: km ? "WELCOME10 — បញ្ចុះតម្លៃ 10%" : "WELCOME10 — 10% off",
    promoText: km ? "ប្រើ WELCOME10 នៅពេលទូទាត់ ដើម្បីបញ្ចុះតម្លៃ 10% លើការបញ្ជាទិញដំបូងរបស់អ្នក។" : "Apply WELCOME10 at checkout for 10% off your first order.",
    trackCardTitle: km ? "តាមដានការបញ្ជាទិញរបស់អ្នក" : "Track your order",
    trackCardText: km ? "បញ្ចូលលេខកូដការបញ្ជាទិញ និងលេខទូរស័ព្ទ ដើម្បីមើលស្ថានភាព។" : "Enter your order code and phone to see its status.",
    // Shop page
    shopTitle: km ? "ហាង" : "Shop",
    searchPlaceholder: km ? "ស្វែងរកផលិតផល…" : "Search products…",
    allCategories: km ? "ប្រភេទទាំងអស់" : "All categories",
    newest: km ? "ថ្មីបំផុត" : "Newest",
    priceLowHigh: km ? "តម្លៃ៖ ពីទាបទៅខ្ពស់" : "Price: low to high",
    priceHighLow: km ? "តម្លៃ៖ ពីខ្ពស់ទៅទាប" : "Price: high to low",
    filter: km ? "ចម្រោះ" : "Filter",
    noProducts: km ? "រកមិនឃើញផលិតផលទេ" : "No products found",
    noProductsHint: km ? "សូមសាកល្បងស្វែងរក ឬប្រភេទផ្សេង។" : "Try a different search or category.",
    clearFilters: km ? "សម្អាតតម្រង" : "Clear filters",
    // Product card
    addToCart: km ? "ដាក់ចូលកន្ត្រក" : "Add to cart",
    quickAdd: km ? "+ បន្ថែមលឿន" : "+ Quick add",
    adding: km ? "កំពុងបន្ថែម…" : "Adding…",
    outOfStock: km ? "អស់ពីស្តុក" : "Out of stock",
    noRating: km ? "មិនទាន់មានការវាយតម្លៃ" : "No rating yet",
    priceUnavailable: km ? "មិនមានតម្លៃ" : "Price unavailable",
    addedToBag: km ? "បានបន្ថែមទៅកន្ត្រករបស់អ្នក" : "Added to your bag",
    guestBagMerged: km ? "ទំនិញដែលអ្នកបានបន្ថែមពេលមិនទាន់ចូលប្រើ ឥឡូវនេះនៅក្នុងកន្ត្រកគណនីរបស់អ្នកហើយ" : "Items you added while signed out are now in your bag",
    bagLoadFailed: km ? "មិនអាចផ្ទុកកន្ត្រកបានទេ — សូមសាកម្តងទៀត" : "Could not load your bag — try again",
    removedFromBag: km ? "បានដកចេញពីកន្ត្រករបស់អ្នក" : "Removed from your bag",
    couldNotRemove: km ? "មិនអាចដកទំនិញនោះចេញបានទេ" : "Could not remove that item",
    couldNotUpdateQty: km ? "មិនអាចកែប្រែបរិមាណបានទេ" : "Could not update quantity",
    signInToCheckout: km ? "ចូលប្រើដើម្បីទូទាត់" : "Sign in to checkout",
    yourBagEmpty: km ? "កន្ត្រករបស់អ្នកទទេ" : "Your bag is empty",
    yourBagEmptyHint: km ? "បន្ថែមទំនិញដែលអ្នកចូលចិត្ត — វានឹងបង្ហាញនៅទីនេះ។" : "Add something you like — it will show up here.",
    continueShopping: km ? "បន្តទិញទំនិញ" : "Continue shopping",
    viewBag: km ? "មើលកន្ត្រក" : "View bag",
    remove: km ? "ដកចេញ" : "Remove",
    // Bag drawer mini-invoice
    loadingBag: km ? "កំពុងផ្ទុកកន្ត្រករបស់អ្នក…" : "Loading your bag…",
    promoCode: km ? "លេខកូដបញ្ចុះតម្លៃ" : "Promo code",
    promoPlaceholder: km ? "លេខកូដ (WELCOME10)" : "Promo code (WELCOME10)",
    apply: km ? "អនុវត្ត" : "Apply",
    enterPromoFirst: km ? "សូមបញ្ចូលលេខកូដបញ្ចុះតម្លៃជាមុន។" : "Enter a promo code first.",
    invalidPromo: km ? "លេខកូដមិនត្រឹមត្រូវ ឬផុតកំណត់ហើយ" : "Invalid or expired promo code",
    promoApplied: km ? "បានអនុវត្ត — បញ្ចុះតម្លៃ" : "Applied —",
    removePromo: km ? "ដកលេខកូដចេញ" : "Remove promo",
    discount: km ? "បញ្ចុះតម្លៃ" : "Discount",
    orderSummary: km ? "សង្ខេបការបញ្ជាទិញ" : "Order summary",
    proceedToCheckout: km ? "បន្តទៅទូទាត់" : "Proceed to checkout",
    paymentNote: km ? "ទូទាត់ជាសាច់ប្រាក់ពេលទទួលទំនិញ, KHQR, ABA, ACLEDA ឬកាត — ផ្ទៀងផ្ទាត់ដោយបុគ្គលិក ពេលទូទាត់។" : "Cash on delivery, KHQR, ABA, ACLEDA or card — staff-verified, pay at checkout.",
    addMoreForFree: km ? "ទិញបន្ថែមដើម្បីបានដឹកជញ្ជូនឥតគិតថ្លៃ" : "Add more for free standard delivery",
    // Cart / checkout / track / account (shared headings)
    cart: km ? "កន្ត្រក" : "Cart",
    checkout: km ? "ទូទាត់" : "Checkout",
    yourBag: km ? "កន្ត្រករបស់អ្នក" : "Your bag",
    subtotal: km ? "សរុបរង" : "Subtotal",
    delivery: km ? "ដឹកជញ្ជូន" : "Delivery",
    total: km ? "សរុប" : "Total",
    free: km ? "ឥតគិតថ្លៃ" : "Free",
    trackOrderTitle: km ? "តាមដានការបញ្ជាទិញ" : "Track order",
    orderCode: km ? "លេខកូដការបញ្ជាទិញ" : "Order code",
    phone: km ? "លេខទូរស័ព្ទ" : "Phone",
    recentOrders: km ? "ការបញ្ជាទិញថ្មីៗ" : "Recent orders",
    viewAllOrders: km ? "មើលការបញ្ជាទិញទាំងអស់" : "View all orders",
    myWishlist: km ? "បញ្ជីចង់បានរបស់ខ្ញុំ" : "My wishlist",
    browseShop: km ? "មើលហាង" : "Browse the shop",
    // Footer
    shop: km ? "ហាង" : "Shop",
    help: km ? "ជំនួយ" : "Help",
    payment: km ? "ការទូទាត់" : "Payment",
    about: km
      ? "សម្លៀកបំពាក់ ស្បែកជើងកីឡា ស្បែកជើងកវែង និងគ្រឿងបន្លាស់ — ដឹកជញ្ជូនទូទាំងប្រទេសកម្ពុជា។"
      : "Clothing, sneakers, boots and accessories — delivered across Cambodia.",
    tagline: km ? "ស្លៀកពាក់ឱ្យទាន់សម័យ។ ធ្វើដំណើរឱ្យលឿន។" : "Dress sharp. Move fast.",
    contactUs: km ? "ទាក់ទងយើង — 096 237 6398" : "Contact us — 096 237 6398",
    paymentText: km
      ? "ការទូទាត់តាមអនឡាញត្រូវបានផ្ទៀងផ្ទាត់ដោយបុគ្គលិករបស់យើង — មិនមានច្រកទូទាត់ស្វ័យប្រវត្តិទេ។ សូមបង្ហោះភស្តុតាងទូទាត់នៅពេលទូទាត់ ហើយក្រុមរបស់យើងនឹងបញ្ជាក់។"
      : "Online payments are verified by our staff — there is no automatic payment gateway. Upload your payment proof at checkout and our team confirms it.",
    paymentMethods: "Cash on Delivery · KHQR · ABA · ACLEDA · Card",
    freeDeliveryFooter: km ? "ដឹកជញ្ជូនស្តង់ដារឥតគិតថ្លៃលើការបញ្ជាទិញលើស $75។" : "Free standard delivery on orders over $75.",
    locationLine: "Phnom Penh, Cambodia · 096 237 6398",
    returnsRefunds: km ? "ការបង្វិល និងសងប្រាក់វិញ" : "Returns & refunds",
    rights: km ? "រក្សាសិទ្ធិគ្រប់យ៉ាង។" : "All rights reserved.",
    footerTag: km ? "សម្លៀកបំពាក់ និងស្បែកជើង · ភ្នំពេញ, កម្ពុជា" : "Clothing & Footwear · Phnom Penh, Cambodia",
    // Legacy keys (kept so older imports still work)
    freeDelivery: km ? "ដឹកជញ្ជូនឥតគិតថ្លៃលើការបញ្ជាទិញលើស $75" : "Free standard delivery on orders over $75",
  };
};
export type Strings = ReturnType<typeof t>;
