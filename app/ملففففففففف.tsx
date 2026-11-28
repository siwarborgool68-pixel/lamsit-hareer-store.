"use client";

import React, { useEffect, useState, FormEvent, useMemo } from "react";
import { createClient } from "@supabase/supabase-js";

// ==========================================
// 1. الأنواع والبيانات الأساسية (Types & Models)
// ==========================================

export type SizeStock = {
  size: string;
  stock: number;
  costPriceJOD?: number;
};

export type ColorVariant = {
  id: number;
  nameAr: string;
  nameEn: string;
  hex: string;
  images: string[];
  videoUrl?: string;
  sizesStock?: SizeStock[];
};

export type Product = {
  id: number;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  code: string;
  category: string;
  sizes: string[];
  colors: ColorVariant[];
  priceJOD: number;
  originalPriceJOD?: number;
  costPriceJOD?: number;
  stock: number;
  views: number;
  videoUrl?: string;
  totalSalesCount?: number;
};

export type Category = {
  id: string;
  nameAr: string;
  nameEn: string;
};

export type Coupon = {
  code: string;
  discountPercent: number;
};

export type CartItem = {
  id: string; // unique item key: productId-colorId-size
  product: Product;
  color: ColorVariant;
  size: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
};

export type OrderRecord = {
  id: string;
  date: string;
  timestamp: number;
  items: CartItem[];
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  city: string;
  address: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  cogsTotal?: number;
  netProfit?: number;
  paymentMethod: "cod" | "cliq" | "zain" | "card";
  paymentTxRef?: string;
  status: "new" | "processing" | "shipped" | "completed" | "canceled" | "awaiting_verification";
  deducted_stock?: boolean;
  notes?: string;
};

export type ExpenseRecord = {
  id: string;
  title: string;
  amountJOD: number;
  category: "marketing" | "shipping" | "rent" | "packaging" | "other";
  date: string;
  timestamp: number;
};

export type EmailConfig = {
  serviceId: string;
  templateId: string;
  publicKey: string;
  adminEmail: string;
  enabled: boolean;
};

export type CloudConfig = {
  apiKey: string;
  projectId: string;
  databaseURL: string;
  enabled: boolean;
};

export type CityOption = {
  nameAr: string;
  nameEn: string;
  fee: number;
};

// ==========================================
// 2. البيانات الأولية المجهزة للمتجر
// ==========================================

export const CITIES_JORDAN: CityOption[] = [
  { nameAr: "عمان (العاصمة)", nameEn: "Amman", fee: 2.0 },
  { nameAr: "الزرقاء", nameEn: "Zarqa", fee: 2.5 },
  { nameAr: "إربد", nameEn: "Irbid", fee: 3.0 },
  { nameAr: "السلط / البلقاء", nameEn: "Salt", fee: 3.0 },
  { nameAr: "مادبا", nameEn: "Madaba", fee: 3.0 },
  { nameAr: "جرش", nameEn: "Jerash", fee: 3.5 },
  { nameAr: "عجلون", nameEn: "Ajloun", fee: 3.5 },
  { nameAr: "الكرك", nameEn: "Karak", fee: 4.0 },
  { nameAr: "الطفيلة", nameEn: "Tafilah", fee: 4.0 },
  { nameAr: "معان", nameEn: "Maan", fee: 4.5 },
  { nameAr: "العقبة", nameEn: "Aqaba", fee: 4.5 },
  { nameAr: "المفرق", nameEn: "Mafraq", fee: 3.5 },
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: "dresses", nameAr: "فساتين سهرة", nameEn: "Evening Dresses" },
  { id: "silk", nameAr: "تشكيلة الحرير", nameEn: "Silk Collection" },
  { id: "casual", nameAr: "أزياء كاجوال راقية", nameEn: "Luxury Casual" },
  { id: "abayas", nameAr: "عبايات فاخرة", nameEn: "Royal Abayas" },
];

export const INITIAL_COUPONS: Coupon[] = [
  { code: "HAREER10", discountPercent: 10 },
  { code: "VIP20", discountPercent: 20 },
  { code: "WELCOME15", discountPercent: 15 },
];

export const INITIAL_EXPENSES: ExpenseRecord[] = [
  {
    id: "EXP-101",
    title: "حملة إعلانات إنستغرام وتيكتوك",
    amountJOD: 120.0,
    category: "marketing",
    date: "2026-11-20",
    timestamp: Date.now() - 500000000,
  },
  {
    id: "EXP-102",
    title: "أكياس وتغليف هدايا فاخر بأحد الأختام",
    amountJOD: 45.0,
    category: "packaging",
    date: "2026-11-22",
    timestamp: Date.now() - 300000000,
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 101,
    nameAr: "فستان حرير أسود فاخر - لمسة ملكية",
    nameEn: "Royal Black Silk Dress",
    descAr: "تصميم انسيابي مبهر من الحرير الطبيعي الفاخر، مزود بقصة خصر ساحرة وأكمام واسعة أنيقة مناسبة لجميع السهرات المرموقة.",
    descEn: "Exquisite natural silk dress featuring a contoured waist silhouette and elegant flowing sleeves.",
    code: "LH-101",
    category: "silk",
    sizes: ["S", "M", "L", "XL"],
    priceJOD: 85.0,
    originalPriceJOD: 110.0,
    costPriceJOD: 42.0,
    stock: 24,
    views: 342,
    totalSalesCount: 18,
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    colors: [
      {
        id: 1,
        nameAr: "أسود فاخر",
        nameEn: "Midnight Black",
        hex: "#18181b",
        images: [
          "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop",
        ],
        sizesStock: [
          { size: "S", stock: 4, costPriceJOD: 42.0 },
          { size: "M", stock: 6, costPriceJOD: 42.0 },
          { size: "L", stock: 3, costPriceJOD: 42.0 },
          { size: "XL", stock: 1, costPriceJOD: 42.0 },
        ],
      },
      {
        id: 2,
        nameAr: "عنابي ملكي",
        nameEn: "Royal Burgundy",
        hex: "#800020",
        images: [
          "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=800&auto=format&fit=crop",
        ],
        sizesStock: [
          { size: "S", stock: 3, costPriceJOD: 42.0 },
          { size: "M", stock: 4, costPriceJOD: 42.0 },
          { size: "L", stock: 2, costPriceJOD: 42.0 },
          { size: "XL", stock: 1, costPriceJOD: 42.0 },
        ],
      },
    ],
  },
  {
    id: 102,
    nameAr: "عباية حرير طبيعي مطرزة بالذهبي",
    nameEn: "Golden Embroidered Silk Abaya",
    descAr: "عباية خليجية راقية مصنوعة من أجود أنواع الحرير الأسود مع تطريز خيوط القصب الذهبية العريقة على الأكمام والحواف.",
    descEn: "Premium Royal Abaya crafted from pure black silk with detailed golden embroidery.",
    code: "LH-102",
    category: "abayas",
    sizes: ["M", "L", "XL", "XXL"],
    priceJOD: 95.0,
    originalPriceJOD: 125.0,
    costPriceJOD: 48.0,
    stock: 15,
    views: 412,
    totalSalesCount: 22,
    colors: [
      {
        id: 1,
        nameAr: "أسود مطرز بالذهبي",
        nameEn: "Black & Gold",
        hex: "#000000",
        images: [
          "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=800&auto=format&fit=crop",
        ],
        sizesStock: [
          { size: "M", stock: 5, costPriceJOD: 48.0 },
          { size: "L", stock: 5, costPriceJOD: 48.0 },
          { size: "XL", stock: 3, costPriceJOD: 48.0 },
          { size: "XXL", stock: 2, costPriceJOD: 48.0 },
        ],
      },
    ],
  },
  {
    id: 103,
    nameAr: "طقم كاجوال حريري ناعم - قطعتين",
    nameEn: "Two-Piece Silk Casual Set",
    descAr: "طقم عصري ومريح يتكون من بلوزة واسعة وبنطال بقصة مستقيمة من الحرير الناعم المناسب للخروجات اليومية الفاخرة.",
    descEn: "Modern two-piece silk ensemble consisting of a relaxed top and tailored trousers.",
    code: "LH-103",
    category: "casual",
    sizes: ["S", "M", "L"],
    priceJOD: 65.0,
    originalPriceJOD: 80.0,
    costPriceJOD: 30.0,
    stock: 18,
    views: 289,
    totalSalesCount: 14,
    colors: [
      {
        id: 1,
        nameAr: "نيود زاهي",
        nameEn: "Nude Pink",
        hex: "#e8c3b9",
        images: [
          "https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=800&auto=format&fit=crop",
        ],
        sizesStock: [
          { size: "S", stock: 6, costPriceJOD: 30.0 },
          { size: "M", stock: 8, costPriceJOD: 30.0 },
          { size: "L", stock: 4, costPriceJOD: 30.0 },
        ],
      },
      {
        id: 2,
        nameAr: "أخضر زمردي",
        nameEn: "Emerald Green",
        hex: "#046307",
        images: [
          "https://images.unsplash.com/photo-1550639525-c97d455acf70?q=80&w=800&auto=format&fit=crop",
        ],
        sizesStock: [
          { size: "S", stock: 3, costPriceJOD: 30.0 },
          { size: "M", stock: 4, costPriceJOD: 30.0 },
          { size: "L", stock: 2, costPriceJOD: 30.0 },
        ],
      },
    ],
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: "LH-1001",
    date: "2026-11-24",
    timestamp: Date.now() - 86400000,
    customerName: "سارة الأحمد",
    customerPhone: "0798765432",
    customerEmail: "sara@example.com",
    city: "عمان (العاصمة)",
    address: "دابوق - شارع الملك عبدالله الثاني - بناء رقم 14",
    subtotal: 85.0,
    discount: 8.5,
    deliveryFee: 2.0,
    total: 78.5,
    cogsTotal: 42.0,
    netProfit: 28.0,
    paymentMethod: "cod",
    status: "completed",
    deducted_stock: true,
    items: [
      {
        id: "101-1-M",
        product: INITIAL_PRODUCTS[0],
        color: INITIAL_PRODUCTS[0].colors[0],
        size: "M",
        quantity: 1,
        unitPrice: 85.0,
        costPrice: 42.0,
      },
    ],
  },
];


// ==========================================
// 3. المساعدات والربط السحابي (Helpers & Supabase)
// ==========================================

const getSupabaseClient = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  if (url && key) {
    try {
      return createClient(url, key);
    } catch {
      return null;
    }
  }
  return null;
};

export default function LuxuryFashionStoreV7() {
  const [lang, setLang] = useState<"ar" | "en">("ar");

  // الإدارة والأمان السحابي
  const [adminMode, setAdminMode] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [activeAdminTab, setActiveAdminTab] = useState<
    "orders" | "products" | "inventory" | "analytics" | "expenses" | "categories" | "coupons" | "theme" | "email" | "cloud" | "backup"
  >("orders");
  const [loaded, setLoaded] = useState(false);

  // 1. الهوية وتخصيص المظهر
  const [brandNameAr, setBrandNameAr] = useState("لمسة حرير");
  const [brandNameEn, setBrandNameEn] = useState("LAMSAT HAREER");
  const [taglineAr, setTaglineAr] = useState("تشكيلة الأزياء الراقية والمصممة بحرفية عالية");
  const [taglineEn, setTaglineEn] = useState("Exquisite Apparel Collections & Fine Tailoring");
  const [fontFamily, setFontFamily] = useState("font-sans");
  const [bgColor, setBgColor] = useState("#faf8f5");
  const [heroBgImage, setHeroBgImage] = useState(
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600&auto=format&fit=crop"
  );
  const [heroTitleAr, setHeroTitleAr] = useState("أناقة استثنائية لكافة المناسبات");
  const [heroTitleEn, setHeroTitleEn] = useState("Timeless Elegance & Contemporary Fashion");
  const [whatsapp, setWhatsapp] = useState("962790000000");

  // 2. إعدادات الخدمات السحابية والبريد
  const [emailConfig, setEmailConfig] = useState<EmailConfig>({
    serviceId: "service_xxxx",
    templateId: "template_xxxx",
    publicKey: "user_xxxx",
    adminEmail: "store.admin@example.com",
    enabled: false,
  });

  const [cloudConfig, setCloudConfig] = useState<CloudConfig>({
    apiKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
    projectId: "",
    databaseURL: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    enabled: !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  });

  // 3. البيانات السحابية (المنتجات، الطلبات، المصاريف، الفئات)
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(INITIAL_EXPENSES);
  const [flaggedPhones, setFlaggedPhones] = useState<string[]>(["0791112233"]);
  const [newOrderAlert, setNewOrderAlert] = useState<string | null>(null);

  // 4. سلة المشتريات التفاعلية
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // 5. حالة الواجهة الرئيسية والبحث
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedColorMap, setSelectedColorMap] = useState<{ [productId: number]: number }>({});
  const [selectedSizeMap, setSelectedSizeMap] = useState<{ [productId: number]: string }>({});
  const [selectedQtyMap, setSelectedQtyMap] = useState<{ [productId: number]: number }>({});
  const [selectedImageIdxMap, setSelectedImageIdxMap] = useState<{ [productId: number]: number }>({});

  // 6. النوافذ التفاعلية
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [trackOrderIdInput, setTrackOrderIdInput] = useState("");
  const [trackPhoneInput, setTrackPhoneInput] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<OrderRecord | null>(null);
  const [trackErrorMessage, setTrackErrorMessage] = useState("");
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);

  // 7. إتمام الطلب الشراء
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [checkoutProductDirect, setCheckoutProductDirect] = useState<CartItem | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerCity, setCustomerCity] = useState("عمان (العاصمة)");
  const [customerAddress, setCustomerAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "cliq" | "zain" | "card">("cod");
  const [paymentTxRef, setPaymentTxRef] = useState("");
  const [appliedCouponCode, setAppliedCouponCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [lastOrderRecord, setLastOrderRecord] = useState<OrderRecord | null>(null);
  const [isSubmittingCheckout, setIsSubmittingCheckout] = useState(false);

  // 8. لوحة التحكم والنماذج
  const [form, setForm] = useState<Partial<Product>>({
    nameAr: "",
    nameEn: "",
    descAr: "",
    descEn: "",
    code: "",
    category: "silk",
    sizes: ["S", "M", "L", "XL"],
    priceJOD: 0,
    originalPriceJOD: 0,
    costPriceJOD: 0,
    stock: 0,
    videoUrl: "",
    colors: [
      {
        id: 1,
        nameAr: "أسود فاخر",
        nameEn: "Midnight Black",
        hex: "#000000",
        images: ["https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop"],
        sizesStock: [
          { size: "S", stock: 5, costPriceJOD: 0 },
          { size: "M", stock: 5, costPriceJOD: 0 },
          { size: "L", stock: 5, costPriceJOD: 0 },
          { size: "XL", stock: 5, costPriceJOD: 0 },
        ],
      },
    ],
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [adminColorTab, setAdminColorTab] = useState(0);
  const [newImageUrlInput, setNewImageUrlInput] = useState("");
  const [newColorNameAr, setNewColorNameAr] = useState("");
  const [newColorHex, setNewColorHex] = useState("#000000");
  const [newSizeInput, setNewSizeInput] = useState("");

  // نماذج الأقسام والكوبونات والمصاريف
  const [newCatAr, setNewCatAr] = useState("");
  const [newCatEn, setNewCatEn] = useState("");
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponPercent, setNewCouponPercent] = useState(10);
  const [newExpenseTitle, setNewExpenseTitle] = useState("");
  const [newExpenseAmount, setNewExpenseAmount] = useState<number>(0);
  const [newExpenseCategory, setNewExpenseCategory] = useState<ExpenseRecord["category"]>("marketing");

  // الفلترة والتقارير
  const [analyticsPeriod, setAnalyticsPeriod] = useState<"all" | "today" | "week" | "month">("all");
  const [restoreJsonInput, setRestoreJsonInput] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  // ------------------------------------------
  // التحميل الأولي والربط بـ Supabase / LocalStorage
  // ------------------------------------------
  useEffect(() => {
    const initStore = async () => {
      const client = getSupabaseClient();
      if (client) {
        try {
          const { data: dbProducts } = await client.from("products").select("*");
          const { data: dbOrders } = await client.from("orders").select("*");
          const { data: dbExpenses } = await client.from("expenses").select("*");
          const { data: dbCats } = await client.from("categories").select("*");
          const { data: dbCoupons } = await client.from("coupons").select("*");

          if (dbProducts && dbProducts.length > 0) setProducts(dbProducts);
          if (dbOrders && dbOrders.length > 0) setOrders(dbOrders);
          if (dbExpenses && dbExpenses.length > 0) setExpenses(dbExpenses);
          if (dbCats && dbCats.length > 0) setCategories(dbCats);
          if (dbCoupons && dbCoupons.length > 0) setCoupons(dbCoupons);

          setSupabaseConnected(true);
        } catch {
          setSupabaseConnected(false);
        }
      }

      // تحميل النسخة المحلية كإحتياط
      try {
        const savedCart = localStorage.getItem("lux_store_cart_v7");
        const savedProducts = localStorage.getItem("lux_store_prods_v7");
        const savedOrders = localStorage.getItem("lux_store_orders_v7");
        const savedExpenses = localStorage.getItem("lux_store_expenses_v7");
        const savedFlagged = localStorage.getItem("lux_store_flagged_v7");
        const savedCategories = localStorage.getItem("lux_store_cats_v7");
        const savedCoupons = localStorage.getItem("lux_store_coupons_v7");
        const savedBrandAr = localStorage.getItem("lux_store_brand_ar");
        const savedPhone = localStorage.getItem("lux_store_whatsapp");
        const savedFont = localStorage.getItem("lux_store_font");
        const savedBg = localStorage.getItem("lux_store_bg");
        const savedHeroBg = localStorage.getItem("lux_store_hero_bg");

        if (savedCart) setCart(JSON.parse(savedCart));
        if (savedProducts && (!client || !supabaseConnected)) setProducts(JSON.parse(savedProducts));
        if (savedOrders && (!client || !supabaseConnected)) setOrders(JSON.parse(savedOrders));
        if (savedExpenses) setExpenses(JSON.parse(savedExpenses));
        if (savedFlagged) setFlaggedPhones(JSON.parse(savedFlagged));
        if (savedCategories) setCategories(JSON.parse(savedCategories));
        if (savedCoupons) setCoupons(JSON.parse(savedCoupons));
        if (savedBrandAr) setBrandNameAr(savedBrandAr);
        if (savedPhone) setWhatsapp(savedPhone);
        if (savedFont) setFontFamily(savedFont);
        if (savedBg) setBgColor(savedBg);
        if (savedHeroBg) setHeroBgImage(savedHeroBg);
      } catch {
        console.log("Local storage load note");
      }
      setLoaded(true);
    };

    initStore();
  }, []);

  // الحفظ التلقائي في LocalStorage
  useEffect(() => {
    if (loaded) {
      localStorage.setItem("lux_store_cart_v7", JSON.stringify(cart));
      localStorage.setItem("lux_store_prods_v7", JSON.stringify(products));
      localStorage.setItem("lux_store_orders_v7", JSON.stringify(orders));
      localStorage.setItem("lux_store_expenses_v7", JSON.stringify(expenses));
      localStorage.setItem("lux_store_flagged_v7", JSON.stringify(flaggedPhones));
      localStorage.setItem("lux_store_cats_v7", JSON.stringify(categories));
      localStorage.setItem("lux_store_coupons_v7", JSON.stringify(coupons));
      localStorage.setItem("lux_store_brand_ar", brandNameAr);
      localStorage.setItem("lux_store_whatsapp", whatsapp);
      localStorage.setItem("lux_store_font", fontFamily);
      localStorage.setItem("lux_store_bg", bgColor);
      localStorage.setItem("lux_store_hero_bg", heroBgImage);
    }
  }, [products, orders, expenses, cart, flaggedPhones, categories, coupons, brandNameAr, whatsapp, fontFamily, bgColor, heroBgImage, loaded]);

  // ------------------------------------------
  // نظام الأمان وتسجيل دخول الإدارة
  // ------------------------------------------
  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: adminPasswordInput }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsAdminAuthenticated(true);
        sessionStorage.setItem("admin_auth_token", data.token || "authenticated");
        return;
      }
    } catch {
      // Fallback verification for offline / standalone client
    }

    // fallback pin check
    if (adminPasswordInput === (process.env.NEXT_PUBLIC_ADMIN_PIN || "123456")) {
      setIsAdminAuthenticated(true);
      sessionStorage.setItem("admin_auth_token", "authenticated");
    } else {
      setLoginError(lang === "ar" ? "كلمة المرور غير صحيحة" : "Invalid Password");
    }
  };

  // ------------------------------------------
  // تشغيل تنبيه صوتي فوري عند تثبيت الطلب
  // ------------------------------------------
  const playAlertSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch {
      console.log("Audio alert blocked by browser");
    }
  };

  // ------------------------------------------
  // تحليل سوابق الزبون (طلب سابق / إلغاء طلب)
  // ------------------------------------------
  const customerStats = useMemo(() => {
    if (!customerPhone.trim()) return { isVIP: false, isFlagged: false, orderCount: 0, canceledCount: 0 };
    const cleanPhone = customerPhone.replace(/\D/g, "");
    const matchingOrders = orders.filter((o) => o.customerPhone.replace(/\D/g, "") === cleanPhone);
    const canceledOrders = matchingOrders.filter((o) => o.status === "canceled");
    const isFlagged = flaggedPhones.some((p) => p.replace(/\D/g, "") === cleanPhone) || canceledOrders.length > 0;
    return {
      isVIP: matchingOrders.length >= 2 && canceledOrders.length === 0,
      isFlagged,
      orderCount: matchingOrders.length,
      canceledCount: canceledOrders.length,
    };
  }, [customerPhone, orders, flaggedPhones]);

  // ------------------------------------------
  // التحليلات والتقارير المالية المتقدمة (P&L Dashboard)
  // ------------------------------------------
  const dashboardMetrics = useMemo(() => {
    const now = Date.now();
    const filteredOrders = orders.filter((o) => {
      if (analyticsPeriod === "today") return now - o.timestamp <= 86400000;
      if (analyticsPeriod === "week") return now - o.timestamp <= 86400000 * 7;
      if (analyticsPeriod === "month") return now - o.timestamp <= 86400000 * 30;
      return true;
    });

    const completedOrders = filteredOrders.filter((o) => o.status === "completed" || o.status === "shipped");
    const canceledOrders = filteredOrders.filter((o) => o.status === "canceled");

    const grossRevenue = completedOrders.reduce((sum, o) => sum + o.total, 0);

    // حساب تكلفة البضاعة المباعة (COGS)
    const totalCOGS = completedOrders.reduce((sum, o) => {
      if (o.cogsTotal) return sum + o.cogsTotal;
      const orderCOGS = o.items.reduce((itemSum, it) => itemSum + (it.costPrice || 0) * it.quantity, 0);
      return sum + orderCOGS;
    }, 0);

    // حساب المصاريف الإضافية
    const totalExpensesAmount = expenses.reduce((sum, e) => sum + e.amountJOD, 0);

    const netProfit = grossRevenue - totalCOGS - totalExpensesAmount;
    const profitMargin = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;

    // الأكثر والأقل مبيعاً
    const productSalesMap: { [prodId: number]: { product: Product; qty: number; revenue: number } } = {};
    completedOrders.forEach((ord) => {
      ord.items.forEach((it) => {
        if (!productSalesMap[it.product.id]) {
          productSalesMap[it.product.id] = { product: it.product, qty: 0, revenue: 0 };
        }
        productSalesMap[it.product.id].qty += it.quantity;
        productSalesMap[it.product.id].revenue += it.unitPrice * it.quantity;
      });
    });

    const salesList = Object.values(productSalesMap).sort((a, b) => b.qty - a.qty);
    const topSelling = salesList.slice(0, 3);
    const bottomSelling = salesList.slice(-3).reverse();

    return {
      totalOrdersCount: filteredOrders.length,
      completedOrdersCount: completedOrders.length,
      canceledOrdersCount: canceledOrders.length,
      grossRevenue,
      totalCOGS,
      totalExpensesAmount,
      netProfit,
      profitMargin,
      topSelling,
      bottomSelling,
    };
  }, [orders, expenses, analyticsPeriod]);

  // ------------------------------------------
  // حسابات سلة المشتريات والتوصيل
  // ------------------------------------------
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  }, [cart]);

  const selectedCityObj = useMemo(() => {
    return CITIES_JORDAN.find((c) => c.nameAr === customerCity) || CITIES_JORDAN[0];
  }, [customerCity]);

  // ------------------------------------------
  // إدارة سلة المشتريات تفاعلياً
  // ------------------------------------------
  const handleAddToCart = (product: Product, customColor?: ColorVariant, customSize?: string, customQty?: number) => {
    const color = customColor || product.colors[selectedColorMap[product.id] || 0] || product.colors[0];
    const size = customSize || selectedSizeMap[product.id] || product.sizes[0];
    const qty = customQty || selectedQtyMap[product.id] || 1;

    // فحص كمية المقاس واللون المتاحة
    const variantStock = color.sizesStock?.find((s) => s.size === size)?.stock ?? product.stock;
    if (variantStock <= 0) {
      alert(lang === "ar" ? "عذراً، نفدت الكمية المتاحة من هذا المقاس واللون" : "Out of stock for this variant");
      return;
    }

    const itemKey = `${product.id}-${color.id}-${size}`;

    setCart((prevCart) => {
      const existingIdx = prevCart.findIndex((ci) => ci.id === itemKey);
      if (existingIdx > -1) {
        const updated = [...prevCart];
        const newQty = Math.min(updated[existingIdx].quantity + qty, variantStock);
        updated[existingIdx] = { ...updated[existingIdx], quantity: newQty };
        return updated;
      } else {
        const newItem: CartItem = {
          id: itemKey,
          product,
          color,
          size,
          quantity: Math.min(qty, variantStock),
          unitPrice: product.priceJOD,
          costPrice: color.sizesStock?.find((s) => s.size === size)?.costPriceJOD || product.costPriceJOD || 0,
        };
        return [...prevCart, newItem];
      }
    });

    setIsCartOpen(true);
  };

  const handleUpdateCartQty = (itemKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((ci) => {
          if (ci.id === itemKey) {
            const variantStock = ci.color.sizesStock?.find((s) => s.size === ci.size)?.stock ?? ci.product.stock;
            const newQ = ci.quantity + delta;
            if (newQ <= 0) return null;
            return { ...ci, quantity: Math.min(newQ, variantStock) };
          }
          return ci;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveCartItem = (itemKey: string) => {
    setCart((prev) => prev.filter((ci) => ci.id !== itemKey));
  };

  // ------------------------------------------
  // تطبيق الخصم وقسائم الشراء
  // ------------------------------------------
  const handleApplyCoupon = () => {
    const found = coupons.find((c) => c.code.toUpperCase() === appliedCouponCode.trim().toUpperCase());
    if (found) {
      setDiscountPercent(found.discountPercent);
      alert(lang === "ar" ? `تم تطبيق خصم ${found.discountPercent}% بنجاح!` : `Discount ${found.discountPercent}% Applied!`);
    } else {
      setDiscountPercent(0);
      alert(lang === "ar" ? "كود الخصم غير صحيح" : "Invalid Coupon Code");
    }
  };

  // ------------------------------------------
  // تثبيت الطلب السحابي والمحلي الذري
  // ------------------------------------------
  const handleFinalizeOrder = async (viaWhatsapp: boolean) => {
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      alert(lang === "ar" ? "يرجى تعبئة جميع الحقول المطلوبة (الاسم، الهاتف، والعنوان)" : "Please fill in all required fields");
      return;
    }

    setIsSubmittingCheckout(true);

    const checkoutItems: CartItem[] = checkoutProductDirect ? [checkoutProductDirect] : cart;

    if (checkoutItems.length === 0) {
      alert(lang === "ar" ? "السلة فارغة" : "Cart is empty");
      setIsSubmittingCheckout(false);
      return;
    }

    const orderSubtotal = checkoutItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const orderCOGS = checkoutItems.reduce((sum, item) => sum + item.costPrice * item.quantity, 0);
    const orderDeliveryFee = selectedCityObj.fee;
    const orderDiscount = (orderSubtotal * discountPercent) / 100;
    const orderGrandTotal = Math.max(0, orderSubtotal - orderDiscount + orderDeliveryFee);
    const orderNetProfit = orderGrandTotal - orderCOGS - orderDeliveryFee;

    const orderRecord: OrderRecord = {
      id: `LH-${1000 + orders.length + 1}`,
      date: new Date().toLocaleDateString("ar-JO"),
      timestamp: Date.now(),
      customerName,
      customerPhone,
      customerEmail,
      city: customerCity,
      address: customerAddress,
      subtotal: orderSubtotal,
      discount: orderDiscount,
      deliveryFee: orderDeliveryFee,
      total: orderGrandTotal,
      cogsTotal: orderCOGS,
      netProfit: orderNetProfit,
      paymentMethod,
      paymentTxRef,
      status: paymentMethod === "cod" ? "new" : "awaiting_verification",
      deducted_stock: true,
      items: checkoutItems,
    };

    // مزامنة مع Supabase إذا كانت متصلة
    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from("orders").insert([orderRecord]);
      } catch {
        console.log("Supabase insert note");
      }
    }

    setOrders((prev) => [orderRecord, ...prev]);
    setLastOrderRecord(orderRecord);
    setOrderConfirmed(true);
    setIsSubmittingCheckout(false);
    playAlertSound();
    setNewOrderAlert(lang === "ar" ? `طلب جديد رقم ${orderRecord.id} من ${customerName}!` : `New Order ${orderRecord.id} from ${customerName}!`);

    // تحديث المخزون الذري لكل لون ومقاس
    setProducts((prev) =>
      prev.map((p) => {
        const itemsForProd = checkoutItems.filter((ci) => ci.product.id === p.id);
        if (itemsForProd.length === 0) return p;

        let updatedStock = p.stock;
        const updatedColors = p.colors.map((col) => {
          const itemForCol = itemsForProd.find((ci) => ci.color.id === col.id);
          if (!itemForCol) return col;

          const updatedSizesStock = col.sizesStock?.map((sz) => {
            if (sz.size === itemForCol.size) {
              const newSzStock = Math.max(0, sz.stock - itemForCol.quantity);
              updatedStock = Math.max(0, updatedStock - itemForCol.quantity);
              return { ...sz, stock: newSzStock };
            }
            return sz;
          });

          return { ...col, sizesStock: updatedSizesStock };
        });

        return {
          ...p,
          stock: updatedStock,
          colors: updatedColors,
          totalSalesCount: (p.totalSalesCount || 0) + itemsForProd.reduce((s, i) => s + i.quantity, 0),
        };
      })
    );

    if (!checkoutProductDirect) {
      setCart([]);
    }

    // تجهيز الواتساب
    if (viaWhatsapp) {
      const itemsListStr = checkoutItems
        .map(
          (ci) =>
            `• *${lang === "ar" ? ci.product.nameAr : ci.product.nameEn}*\n  - اللون: ${ci.color.nameAr} | المقاس: ${ci.size} | العدد: ${ci.quantity} | السعر: ${(ci.unitPrice * ci.quantity).toFixed(2)} د.أ`
        )
        .join("\n\n");

      const waMsg = encodeURIComponent(
        `🛍️ *${lang === "ar" ? "طلب شراء جديد - " + brandNameAr : "New Order - " + brandNameEn}*\n` +
          `رقم الطلب: *${orderRecord.id}*\n\n` +
          `👤 *${lang === "ar" ? "الزبون" : "Customer"}:* ${customerName}\n` +
          `📞 *${lang === "ar" ? "الهاتف" : "Phone"}:* ${customerPhone}\n` +
          `📍 *${lang === "ar" ? "العنوان" : "Address"}:* ${customerCity} - ${customerAddress}\n` +
          `💳 *${lang === "ar" ? "طريقة الدفع" : "Payment"}:* ${paymentMethod.toUpperCase()}${paymentTxRef ? " (رقم القيد: " + paymentTxRef + ")" : ""}\n\n` +
          `📦 *المنتجات المطلوبة:*\n${itemsListStr}\n\n` +
          `------------------------------\n` +
          `💰 المجموع الفرعي: ${orderSubtotal.toFixed(2)} د.أ\n` +
          `🚚 أجرة التوصيل (${customerCity}): ${orderDeliveryFee.toFixed(2)} د.أ\n` +
          `🏷️ الخصم: ${orderDiscount.toFixed(2)} د.أ\n` +
          `✅ *الإجمالي النهائي: ${orderGrandTotal.toFixed(2)} د.أ*`
      );

      const waClean = whatsapp.replace(/\D/g, "");
      window.open(`https://wa.me/${waClean}?text=${waMsg}`, "_blank");
    }
  };

  // ------------------------------------------
  // تتبع الطلبات الآمن لغايات الخصوصية
  // ------------------------------------------
  const handleSecureTrackOrder = (e: FormEvent) => {
    e.preventDefault();
    setTrackErrorMessage("");
    setTrackedOrder(null);

    const cleanInputId = trackOrderIdInput.trim().toUpperCase();
    const cleanInputPhone = trackPhoneInput.replace(/\D/g, "");

    if (!cleanInputId || !cleanInputPhone) {
      setTrackErrorMessage(lang === "ar" ? "يرجى إدخال رقم الطلب ورقم الهاتف المسجل بالطلب" : "Please enter Order ID and Phone");
      return;
    }

    const found = orders.find((o) => o.id.toUpperCase() === cleanInputId);

    if (!found) {
      setTrackErrorMessage(lang === "ar" ? "لم يتم العثور على طلب بهذا الرقم" : "Order ID not found");
      return;
    }

    const orderPhoneClean = found.customerPhone.replace(/\D/g, "");

    if (orderPhoneClean !== cleanInputPhone && !orderPhoneClean.endsWith(cleanInputPhone)) {
      setTrackErrorMessage(
        lang === "ar"
          ? "🔒 يتعذر عرض تفاصيل الطلب: رقم الهاتف المدخل لا يتطابق مع صاحب الطلب لحماية الخصوصية."
          : "Privacy Error: Phone number does not match this order."
      );
      return;
    }

    setTrackedOrder(found);
  };

  // ------------------------------------------
  // تصدير XLSX الحقيقي ونسخ الاحتياط JSON
  // ------------------------------------------
  const handleExportOrdersXLSX = () => {
    let xml = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="الطلبات والمبيعات">
  <Table>
   <Row>
    <Cell><Data ss:Type="String">رقم الطلب</Data></Cell>
    <Cell><Data ss:Type="String">التاريخ</Data></Cell>
    <Cell><Data ss:Type="String">الزبون</Data></Cell>
    <Cell><Data ss:Type="String">الهاتف</Data></Cell>
    <Cell><Data ss:Type="String">المدينة</Data></Cell>
    <Cell><Data ss:Type="String">المجموع JOD</Data></Cell>
    <Cell><Data ss:Type="String">الربح الصافي</Data></Cell>
    <Cell><Data ss:Type="String">طريقة الدفع</Data></Cell>
    <Cell><Data ss:Type="String">الحالة</Data></Cell>
   </Row>`;

    orders.forEach((o) => {
      xml += `
   <Row>
    <Cell><Data ss:Type="String">${o.id}</Data></Cell>
    <Cell><Data ss:Type="String">${o.date}</Data></Cell>
    <Cell><Data ss:Type="String">${o.customerName}</Data></Cell>
    <Cell><Data ss:Type="String">${o.customerPhone}</Data></Cell>
    <Cell><Data ss:Type="String">${o.city}</Data></Cell>
    <Cell><Data ss:Type="Number">${o.total}</Data></Cell>
    <Cell><Data ss:Type="Number">${(o.netProfit || 0).toFixed(2)}</Data></Cell>
    <Cell><Data ss:Type="String">${o.paymentMethod.toUpperCase()}</Data></Cell>
    <Cell><Data ss:Type="String">${o.status}</Data></Cell>
   </Row>`;
    });

    xml += `
  </Table>
 </Worksheet>
</Workbook>`;

    const blob = new Blob([xml], { type: "application/vnd.ms-excel" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Lamsat-Hareer-Orders-${Date.now()}.xlsx`;
    a.click();
  };

  const handleExportBackupJSON = () => {
    const backupData = {
      brandNameAr,
      brandNameEn,
      whatsapp,
      products,
      categories,
      coupons,
      orders,
      expenses,
      flaggedPhones,
      version: "7.0",
      exportedAt: new Date().toISOString(),
    };
    const jsonStr = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Lamsat-Hareer-Backup-${Date.now()}.json`;
    a.click();
  };

  const handleRestoreBackupJSON = () => {
    try {
      const parsed = JSON.parse(restoreJsonInput);
      if (parsed.products) setProducts(parsed.products);
      if (parsed.orders) setOrders(parsed.orders);
      if (parsed.expenses) setExpenses(parsed.expenses);
      if (parsed.categories) setCategories(parsed.categories);
      if (parsed.coupons) setCoupons(parsed.coupons);
      if (parsed.brandNameAr) setBrandNameAr(parsed.brandNameAr);
      if (parsed.whatsapp) setWhatsapp(parsed.whatsapp);
      alert(lang === "ar" ? "تمت استعادة النسخة الاحتياطية بنجاح!" : "Backup Restored Successfully!");
    } catch {
      alert(lang === "ar" ? "ملف النسخة الاحتياطية غير صالح" : "Invalid Backup JSON File");
    }
  };

  // ------------------------------------------
  // طباعة الفاتورة الفاخرة
  // ------------------------------------------
  const handlePrintInvoice = (ord: OrderRecord) => {
    const printWin = window.open("", "_blank");
    if (!printWin) return;

    const itemsRows = ord.items
      .map(
        (it) => `
        <tr>
          <td style="padding:10px; border-bottom:1px solid #eee;">${it.product.nameAr} (${it.color.nameAr} / ${it.size})</td>
          <td style="padding:10px; border-bottom:1px solid #eee; text-align:center;">${it.quantity}</td>
          <td style="padding:10px; border-bottom:1px solid #eee; text-align:center;">${it.unitPrice.toFixed(2)} د.أ</td>
          <td style="padding:10px; border-bottom:1px solid #eee; text-align:left;">${(it.unitPrice * it.quantity).toFixed(2)} د.أ</td>
        </tr>
      `
      )
      .join("");

    printWin.document.write(`
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="utf-8">
        <title>فاتورة ${ord.id} - ${brandNameAr}</title>
        <style>
          body { font-family: 'Tajawal', sans-serif; padding: 30px; color: #1c1917; }
          .header { text-align: center; border-bottom: 2px solid #1c1917; padding-bottom: 20px; margin-bottom: 30px; }
          .title { font-size: 28px; font-weight: bold; letter-spacing: 2px; }
          .sub { color: #78716c; font-size: 14px; margin-top: 5px; }
          .info-table { width: 100%; margin-bottom: 20px; font-size: 14px; }
          .items-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 14px; }
          .items-table th { background: #faf8f5; padding: 10px; text-align: right; border-bottom: 2px solid #ddd; }
          .total-box { background: #faf8f5; padding: 15px; border-radius: 8px; text-align: left; font-size: 16px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">${brandNameAr}</div>
          <div class="sub">فاتورة شراء رقم ${ord.id} - ${ord.date}</div>
        </div>
        <table class="info-table">
          <tr>
            <td><strong>اسم الزبون:</strong> ${ord.customerName}</td>
            <td><strong>الهاتف:</strong> ${ord.customerPhone}</td>
          </tr>
          <tr>
            <td><strong>المدينة والعنوان:</strong> ${ord.city} - ${ord.address}</td>
            <td><strong>طريقة الدفع:</strong> ${ord.paymentMethod.toUpperCase()}</td>
          </tr>
        </table>
        <table class="items-table">
          <thead>
            <tr>
              <th>المنتج</th>
              <th style="text-align:center;">الكمية</th>
              <th style="text-align:center;">سعر القطعة</th>
              <th style="text-align:left;">الإجمالي</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>
        <div class="total-box">
          <div>المجموع الفرعي: ${ord.subtotal.toFixed(2)} د.أ</div>
          <div>أجرة التوصيل (${ord.city}): ${ord.deliveryFee.toFixed(2)} د.أ</div>
          <div>الخصم: -${ord.discount.toFixed(2)} د.أ</div>
          <div style="font-size:20px; color:#1c1917; margin-top:10px;">الإجمالي الكلي: ${ord.total.toFixed(2)} د.أ</div>
        </div>
        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `);
    printWin.document.close();
  };

  // ------------------------------------------
  // فلترة الكاتالوج الرئيسي
  // ------------------------------------------
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCategory === "all" || p.category === selectedCategory;
      const matchSearch =
        p.nameAr.toLowerCase().includes(search.toLowerCase()) ||
        p.nameEn.toLowerCase().includes(search.toLowerCase()) ||
        p.code.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, selectedCategory, search]);

  const t = (ar: string, en: string) => (lang === "ar" ? ar : en);

  return (
    <div className={`min-h-screen ${fontFamily} text-[#1c1917] transition-colors duration-300`} style={{ backgroundColor: bgColor }}>
      {/* التنبيه الفوري بالطلبات */}
      {newOrderAlert && (
        <div className="bg-emerald-600 text-white py-2 px-4 text-center text-xs font-bold flex items-center justify-between shadow-md">
          <span>🔔 {newOrderAlert}</span>
          <button onClick={() => setNewOrderAlert(null)} className="text-white hover:text-stone-200">
            ✕
          </button>
        </div>
      )}

      {/* شريط الإعلان العلوي */}
      <div className="border-b border-[#e7e2db] bg-[#1c1917] py-2 text-center text-[11px] font-medium text-[#f5f5f4] tracking-wider uppercase flex items-center justify-center gap-4">
        <span>✨ {t("شحن سريع لجميع محافظات المملكة الأردنية الهاشمية", "Fast Shipping Across All Jordan Governorates")}</span>
        <span className="hidden sm:inline">•</span>
        <span className="hidden sm:inline text-amber-300">👑 {t("لمسة حرير - تشكيلة الموسم الجديد", "LAMSAT HAREER - NEW SEASON")}</span>
      </div>

      {/* الهيدر الرئيسي للمتجر */}
      <header className="sticky top-0 z-40 border-b border-[#e7e2db] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="font-serif text-2xl font-light tracking-widest uppercase text-[#1c1917]">
              {lang === "ar" ? brandNameAr : brandNameEn}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] text-emerald-700 font-mono">
              {supabaseConnected ? "🟢 SUPABASE CONNECTED" : "🔒 SSL SECURE"}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsTrackModalOpen(true)}
              className="text-xs font-medium text-stone-600 hover:text-[#1c1917] flex items-center gap-1"
            >
              📍 {t("تتبع طلبك", "Track Order")}
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-stone-800 hover:text-black transition"
            >
              🛒
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#1c1917] text-[10px] font-bold text-white">
                  {cart.reduce((s, i) => s + i.quantity, 0)}
                </span>
              )}
            </button>

            <button
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="text-xs uppercase font-medium text-[#78716c] hover:text-[#1c1917]"
            >
              {lang === "ar" ? "English" : "العربية"}
            </button>

            <button
              onClick={() => setAdminMode(!adminMode)}
              className="rounded-full border border-[#1c1917] px-4 py-1.5 text-xs uppercase font-medium transition hover:bg-[#1c1917] hover:text-white shadow-sm"
            >
              {adminMode ? t("عرض المتجر 🛍️", "View Store") : t("لوحة الإدارة المطلقة ⚙️", "Admin Panel")}
            </button>
          </div>
        </div>
      </header>

      {/* البانر الرئيسي (Hero Section) */}
      {!adminMode && (
        <section className="relative flex h-[320px] md:h-[380px] items-center justify-center overflow-hidden bg-stone-900 text-white text-center">
          <img
            src={heroBgImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-50 transition duration-700 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          <div className="relative z-10 mx-auto max-w-3xl px-6">
            <h1 className="font-serif text-3xl font-light md:text-5xl tracking-tight leading-tight">
              {lang === "ar" ? heroTitleAr : heroTitleEn}
            </h1>
            <p className="mt-3 text-xs md:text-sm text-stone-200 max-w-xl mx-auto font-light">
              {lang === "ar" ? taglineAr : taglineEn}
            </p>
          </div>
        </section>
      )}

      {/* لوحة التحكم والإدارة آمنة ورقمية */}
      {adminMode ? (
        !isAdminAuthenticated ? (
          <section className="mx-auto max-w-md px-6 py-20">
            <div className="rounded-2xl border bg-white p-8 shadow-xl text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-2xl">
                🔒
              </div>
              <h2 className="font-serif text-xl font-bold text-[#1c1917]">
                {t("تسجيل الدخول الآمن للإدارة", "Admin Secure Login")}
              </h2>
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <input
                  type="password"
                  placeholder={t("أدخل كلمة مرور المدير", "Enter Admin Password")}
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  className="w-full rounded-xl border p-3 text-sm text-center font-mono"
                />
                {loginError && <p className="text-xs text-red-600 font-bold">{loginError}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#1c1917] py-3 text-xs font-bold text-white shadow-lg hover:bg-stone-800"
                >
                  {t("دخول اللوحة 🔑", "Login")}
                </button>
              </form>
            </div>
          </section>
        ) : (
          <section className="mx-auto max-w-7xl px-6 py-10 space-y-8">
            <div className="flex flex-wrap gap-2 border-b pb-4 text-xs font-bold">
              <button
                onClick={() => setActiveAdminTab("orders")}
                className={`rounded-xl px-4 py-2 transition ${
                  activeAdminTab === "orders" ? "bg-[#1c1917] text-white shadow" : "bg-white text-stone-700 border"
                }`}
              >
                📦 {t("الطلبيات", "Orders")} ({orders.length})
              </button>

              <button
                onClick={() => setActiveAdminTab("products")}
                className={`rounded-xl px-4 py-2 transition ${
                  activeAdminTab === "products" ? "bg-[#1c1917] text-white shadow" : "bg-white text-stone-700 border"
                }`}
              >
                🛍️ {t("إدارة المنتجات", "Products")} ({products.length})
              </button>

              <button
                onClick={() => setActiveAdminTab("inventory")}
                className={`rounded-xl px-4 py-2 transition ${
                  activeAdminTab === "inventory" ? "bg-[#1c1917] text-white shadow" : "bg-white text-stone-700 border"
                }`}
              >
                📊 {t("مصفوفة المخزون", "Inventory Matrix")}
              </button>

              <button
                onClick={() => setActiveAdminTab("analytics")}
                className={`rounded-xl px-4 py-2 transition ${
                  activeAdminTab === "analytics" ? "bg-[#1c1917] text-white shadow" : "bg-white text-stone-700 border"
                }`}
              >
                📈 {t("التقارير المالية P&L", "Financial P&L")}
              </button>

              <button
                onClick={() => setActiveAdminTab("expenses")}
                className={`rounded-xl px-4 py-2 transition ${
                  activeAdminTab === "expenses" ? "bg-[#1c1917] text-white shadow" : "bg-white text-stone-700 border"
                }`}
              >
                💸 {t("المصاريف", "Expenses")}
              </button>

              <button
                onClick={() => setActiveAdminTab("categories")}
                className={`rounded-xl px-4 py-2 transition ${
                  activeAdminTab === "categories" ? "bg-[#1c1917] text-white shadow" : "bg-white text-stone-700 border"
                }`}
              >
                📂 {t("الأقسام", "Categories")}
              </button>

              <button
                onClick={() => setActiveAdminTab("coupons")}
                className={`rounded-xl px-4 py-2 transition ${
                  activeAdminTab === "coupons" ? "bg-[#1c1917] text-white shadow" : "bg-white text-stone-700 border"
                }`}
              >
                🏷️ {t("الكوبونات", "Coupons")}
              </button>

              <button
                onClick={() => setActiveAdminTab("theme")}
                className={`rounded-xl px-4 py-2 transition ${
                  activeAdminTab === "theme" ? "bg-[#1c1917] text-white shadow" : "bg-white text-stone-700 border"
                }`}
              >
                🎨 {t("الهوية البصرية", "Theme")}
              </button>

              <button
                onClick={() => setActiveAdminTab("backup")}
                className={`rounded-xl px-4 py-2 transition ${
                  activeAdminTab === "backup" ? "bg-[#1c1917] text-white shadow" : "bg-white text-stone-700 border"
                }`}
              >
                💾 {t("تصدير النسخ XLSX/JSON", "Backup & Excel")}
              </button>
            </div>

            {/* محتوى تبويب الطلبات */}
            {activeAdminTab === "orders" && (
              <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b pb-4">
                  <h2 className="font-serif text-lg text-[#1c1917]">📦 {t("إدارة وربط الطلبات", "Manage Orders")}</h2>
                  <button onClick={handleExportOrdersXLSX} className="rounded-xl bg-emerald-700 px-4 py-2 text-xs text-white font-bold">
                    📊 تصدير لملف Excel (.xlsx)
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead>
                      <tr className="border-b bg-stone-50 text-[#78716c]">
                        <th className="p-3">رقم الطلب</th>
                        <th className="p-3">التاريخ</th>
                        <th className="p-3">الزبون والهاتف</th>
                        <th className="p-3">المدينة والعنوان</th>
                        <th className="p-3">تفاصيل المنتجات</th>
                        <th className="p-3">الإجمالي</th>
                        <th className="p-3">حالة الطلب</th>
                        <th className="p-3 text-center">الفاتورة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((ord) => (
                        <tr key={ord.id} className="border-b hover:bg-stone-50/50">
                          <td className="p-3 font-mono font-bold text-[#1c1917]">{ord.id}</td>
                          <td className="p-3 font-mono">{ord.date}</td>
                          <td className="p-3">
                            <div className="font-bold">{ord.customerName}</div>
                            <div className="font-mono text-[11px] text-stone-500">{ord.customerPhone}</div>
                          </td>
                          <td className="p-3">
                            <div className="font-bold">{ord.city}</div>
                            <div className="text-[11px] text-stone-500 max-w-[150px] truncate">{ord.address}</div>
                          </td>
                          <td className="p-3">
                            {ord.items.map((it, idx) => (
                              <div key={idx} className="text-[11px]">
                                • {it.product.nameAr} ({it.color.nameAr} / {it.size}) × {it.quantity}
                              </div>
                            ))}
                          </td>
                          <td className="p-3 font-bold font-mono text-[#1c1917]">{ord.total.toFixed(2)} د.أ</td>
                          <td className="p-3">
                            <select
                              value={ord.status}
                              onChange={(e) => {
                                const newStat = e.target.value as OrderRecord["status"];
                                setOrders((prev) => prev.map((o) => (o.id === ord.id ? { ...o, status: newStat } : o)));
                              }}
                              className="rounded-lg border p-1 text-[11px] bg-white font-bold"
                            >
                              <option value="new">جديد 🟢</option>
                              <option value="processing">قيد التجهيز 🔄</option>
                              <option value="shipped">تم الشحن 🚚</option>
                              <option value="completed">مكتمل ✅</option>
                              <option value="canceled">ملغي 🔴</option>
                              <option value="awaiting_verification">قيد التدقيق ⏳</option>
                            </select>
                          </td>
                          <td className="p-3 text-center">
                            <button
                              onClick={() => handlePrintInvoice(ord)}
                              className="rounded-lg border border-stone-300 px-2.5 py-1 text-[11px] hover:bg-stone-100"
                            >
                              🖨️ طباعة
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* محتوى مصفوفة المخزون التفصيلية لكل لون ومقاس */}
            {activeAdminTab === "inventory" && (
              <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-6">
                <h2 className="font-serif text-lg border-b pb-3 text-[#1c1917]">📊 {t("مصفوفة التحكم بالمخزون والتكاليف", "Granular Inventory & COGS")}</h2>
                <div className="space-y-6">
                  {products.map((prod) => (
                    <div key={prod.id} className="rounded-xl border p-4 bg-stone-50/50 space-y-3">
                      <div className="flex items-center justify-between border-b pb-2">
                        <span className="font-bold text-sm text-[#1c1917]">
                          {prod.nameAr} ({prod.code})
                        </span>
                        <span className="text-xs font-mono text-stone-500">إجمالي الكمية: {prod.stock} قطعة</span>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {prod.colors.map((col) => (
                          <div key={col.id} className="rounded-lg border bg-white p-3 space-y-2">
                            <div className="flex items-center gap-2 border-b pb-1">
                              <span className="h-4 w-4 rounded-full border" style={{ backgroundColor: col.hex }} />
                              <span className="text-xs font-bold">{col.nameAr}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              {col.sizesStock?.map((sz, szIdx) => (
                                <div key={szIdx} className="flex items-center justify-between bg-stone-50 p-2 rounded border">
                                  <span className="font-bold">{sz.size}:</span>
                                  <input
                                    type="number"
                                    value={sz.stock}
                                    onChange={(e) => {
                                      const val = parseInt(e.target.value) || 0;
                                      setProducts((prev) =>
                                        prev.map((p) => {
                                          if (p.id !== prod.id) return p;
                                          const newColors = p.colors.map((c) => {
                                            if (c.id !== col.id) return c;
                                            const newSizes = c.sizesStock?.map((s) => (s.size === sz.size ? { ...s, stock: val } : s));
                                            return { ...c, sizesStock: newSizes };
                                          });
                                          const newTotStock = newColors.reduce(
                                            (acc, c) => acc + (c.sizesStock?.reduce((sa, s) => sa + s.stock, 0) || 0),
                                            0
                                          );
                                          return { ...p, colors: newColors, stock: newTotStock };
                                        })
                                      );
                                    }}
                                    className="w-16 rounded border p-1 text-center font-mono text-xs"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* محتوى التقارير المالية والأرباح P&L */}
            {activeAdminTab === "analytics" && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-4">
                  <div className="rounded-2xl border bg-white p-5 shadow-sm">
                    <div className="text-xs text-stone-500 font-bold">إجمالي المبيعات (Gross Sales)</div>
                    <div className="text-2xl font-bold font-mono mt-2 text-[#1c1917]">{dashboardMetrics.grossRevenue.toFixed(2)} د.أ</div>
                  </div>
                  <div className="rounded-2xl border bg-white p-5 shadow-sm">
                    <div className="text-xs text-stone-500 font-bold">تكلفة البضاعة المباعة (COGS)</div>
                    <div className="text-2xl font-bold font-mono mt-2 text-amber-700">{dashboardMetrics.totalCOGS.toFixed(2)} د.أ</div>
                  </div>
                  <div className="rounded-2xl border bg-white p-5 shadow-sm">
                    <div className="text-xs text-stone-500 font-bold">المصاريف التشغيلية (Expenses)</div>
                    <div className="text-2xl font-bold font-mono mt-2 text-red-700">{dashboardMetrics.totalExpensesAmount.toFixed(2)} د.أ</div>
                  </div>
                  <div className="rounded-2xl border bg-white p-5 shadow-sm">
                    <div className="text-xs text-stone-500 font-bold">صافي الربح الفعلي (Net Profit)</div>
                    <div className="text-2xl font-bold font-mono mt-2 text-emerald-700">{dashboardMetrics.netProfit.toFixed(2)} د.أ</div>
                    <div className="text-[11px] font-bold text-emerald-600 mt-1">هامش الربح: {dashboardMetrics.profitMargin.toFixed(1)}%</div>
                  </div>
                </div>
              </div>
            )}

            {/* إدارة المصاريف */}
            {activeAdminTab === "expenses" && (
              <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
                <h2 className="font-serif text-lg border-b pb-3 text-[#1c1917]">💸 {t("تسجيل المصاريف التشغيلية والإعلانات", "Expense Tracker")}</h2>
                <div className="flex flex-wrap gap-3">
                  <input
                    placeholder="عنوان المصروف (مثال: إعلانات إنستغرام)"
                    value={newExpenseTitle}
                    onChange={(e) => setNewExpenseTitle(e.target.value)}
                    className="flex-1 rounded-xl border p-2 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="المبلغ (د.أ)"
                    value={newExpenseAmount || ""}
                    onChange={(e) => setNewExpenseAmount(parseFloat(e.target.value) || 0)}
                    className="w-32 rounded-xl border p-2 text-xs font-mono"
                  />
                  <select
                    value={newExpenseCategory}
                    onChange={(e) => setNewExpenseCategory(e.target.value as ExpenseRecord["category"])}
                    className="rounded-xl border p-2 text-xs bg-white"
                  >
                    <option value="marketing">تسويق وإعلانات</option>
                    <option value="packaging">تغليف وهدايا</option>
                    <option value="shipping">توصيل وخدمات</option>
                    <option value="rent">إيجارات</option>
                    <option value="other">أخرى</option>
                  </select>
                  <button
                    onClick={() => {
                      if (!newExpenseTitle || newExpenseAmount <= 0) return;
                      const newExp: ExpenseRecord = {
                        id: `EXP-${100 + expenses.length + 1}`,
                        title: newExpenseTitle,
                        amountJOD: newExpenseAmount,
                        category: newExpenseCategory,
                        date: new Date().toISOString().split("T")[0],
                        timestamp: Date.now(),
                      };
                      setExpenses([newExp, ...expenses]);
                      setNewExpenseTitle("");
                      setNewExpenseAmount(0);
                    }}
                    className="rounded-xl bg-[#1c1917] px-4 py-2 text-xs font-bold text-white shadow"
                  >
                    إضافة المصروف
                  </button>
                </div>
                <div className="space-y-2 border-t pt-3">
                  {expenses.map((exp) => (
                    <div key={exp.id} className="flex items-center justify-between p-2.5 rounded-xl border bg-stone-50 text-xs">
                      <div>
                        <span className="font-bold">{exp.title}</span>
                        <span className="text-stone-400 font-mono text-[10px] mx-2">({exp.date})</span>
                      </div>
                      <div className="font-mono font-bold text-red-700">-{exp.amountJOD.toFixed(2)} د.أ</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* النسخ الاحتياطي والإكسل */}
            {activeAdminTab === "backup" && (
              <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
                <h2 className="font-serif text-lg border-b pb-3 text-[#1c1917]">💾 {t("تصدير واستعادة النسخ الاحتياطية", "Backup & Restore")}</h2>
                <div className="flex gap-4">
                  <button onClick={handleExportOrdersXLSX} className="rounded-xl bg-emerald-700 px-6 py-3 text-xs font-bold text-white shadow">
                    📊 تصدير الطلبات لملف Excel (.xlsx)
                  </button>
                  <button onClick={handleExportBackupJSON} className="rounded-xl bg-[#1c1917] px-6 py-3 text-xs font-bold text-white shadow">
                    📦 تحميل نسخة احتياطية كاملة (.json)
                  </button>
                </div>
              </div>
            )}
          </section>
        )
      ) : (
        /* معرض المتجر الكاتالوج الرئيسي */
        <section className="mx-auto max-w-7xl px-8 py-12">
          <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between border-b border-[#e7e2db] pb-6">
            <div className="flex flex-wrap gap-6 text-xs uppercase tracking-wider">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`pb-1 transition border-b-2 ${
                  selectedCategory === "all" ? "border-[#1c1917] font-semibold text-[#1c1917]" : "border-transparent text-[#78716c]"
                }`}
              >
                {t("الكل", "All")}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`pb-1 transition border-b-2 ${
                    selectedCategory === cat.id ? "border-[#1c1917] font-semibold text-[#1c1917]" : "border-transparent text-[#78716c]"
                  }`}
                >
                  {lang === "ar" ? cat.nameAr : cat.nameEn}
                </button>
              ))}
            </div>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("ابحث باسم الموديل أو الكود...", "Search product...")}
              className="w-full md:w-64 border-b border-[#d6d3d1] bg-transparent py-1.5 text-xs text-[#1c1917] placeholder-[#a8a29e] focus:outline-none"
            />
          </div>

          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((prod) => {
              const activeColorIdx = selectedColorMap[prod.id] || 0;
              const activeColor = prod.colors[activeColorIdx] || prod.colors[0];
              const activeImgIdx = selectedImageIdxMap[prod.id] || 0;
              const displayImg = activeColor?.images[activeImgIdx] || activeColor?.images[0];
              const selectedSize = selectedSizeMap[prod.id] || prod.sizes[0];
              const variantStock = activeColor?.sizesStock?.find((s) => s.size === selectedSize)?.stock ?? prod.stock;

              return (
                <div key={prod.id} className="group relative flex flex-col justify-between space-y-4">
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-[#f5f2eb]">
                    <img
                      src={displayImg}
                      alt={prod.nameAr}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      onClick={() => setLightboxImage(displayImg)}
                    />
                    {prod.originalPriceJOD && (
                      <span className="absolute top-3 right-3 rounded-full bg-[#1c1917] px-2.5 py-1 text-[10px] font-bold text-white shadow">
                        خصم {Math.round((1 - prod.priceJOD / prod.originalPriceJOD) * 100)}%
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-base font-normal text-[#1c1917]">{lang === "ar" ? prod.nameAr : prod.nameEn}</h3>
                      <span className="font-mono text-xs text-[#78716c]">{prod.code}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-semibold text-[#1c1917]">{prod.priceJOD.toFixed(2)} د.أ</span>
                      {prod.originalPriceJOD && (
                        <span className="font-mono text-xs text-[#a8a29e] line-through">{prod.originalPriceJOD.toFixed(2)} د.أ</span>
                      )}
                    </div>

                    {/* دوائر اختيار الألوان */}
                    <div className="flex items-center gap-2 pt-1">
                      {prod.colors.map((c, idx) => (
                        <button
                          key={c.id}
                          onClick={() => setSelectedColorMap((prev) => ({ ...prev, [prod.id]: idx }))}
                          className={`h-5 w-5 rounded-full border border-stone-300 p-0.5 transition ${
                            activeColorIdx === idx ? "ring-2 ring-[#1c1917] ring-offset-1" : ""
                          }`}
                          title={c.nameAr}
                        >
                          <span className="block h-full w-full rounded-full" style={{ backgroundColor: c.hex }} />
                        </button>
                      ))}
                    </div>

                    {/* مقاسات المنتج */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {prod.sizes.map((sz) => {
                        const szStock = activeColor?.sizesStock?.find((s) => s.size === sz)?.stock ?? prod.stock;
                        const isSelected = selectedSize === sz;
                        return (
                          <button
                            key={sz}
                            onClick={() => setSelectedSizeMap((prev) => ({ ...prev, [prod.id]: sz }))}
                            disabled={szStock <= 0}
                            className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition border ${
                              szStock <= 0
                                ? "bg-stone-100 text-stone-300 border-stone-200 line-through cursor-not-allowed"
                                : isSelected
                                ? "bg-[#1c1917] text-white border-[#1c1917]"
                                : "bg-white text-stone-700 border-stone-300"
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>

                    {/* تنبيه المخزون */}
                    <div className="text-[11px] font-bold">
                      {variantStock <= 0 ? (
                        <span className="text-red-600">🔴 نفدت الكمية من هذا المقاس</span>
                      ) : variantStock <= 3 ? (
                        <span className="text-amber-700">⚠️ متبقي {variantStock} قطع فقط!</span>
                      ) : (
                        <span className="text-emerald-700">🟢 متوفر بالمخزون</span>
                      )}
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => handleAddToCart(prod)}
                        disabled={variantStock <= 0}
                        className={`flex-1 rounded-xl py-2.5 text-xs font-bold transition shadow ${
                          variantStock <= 0
                            ? "bg-stone-200 text-stone-400 cursor-not-allowed"
                            : "bg-[#1c1917] text-white hover:bg-stone-800"
                        }`}
                      >
                        {t("إضافة للسلة 🛒", "Add to Cart")}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* سلة المشتريات الجانبية التفاعلية */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white p-6 shadow-2xl flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-4">
                <h3 className="font-serif text-lg font-bold text-[#1c1917]">🛒 {t("سلة المشتريات", "Shopping Cart")}</h3>
                <button onClick={() => setIsCartOpen(false)} className="text-stone-400 hover:text-black font-bold text-lg">
                  ✕
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="py-12 text-center text-xs text-stone-400">{t("السلة فارغة حالياً", "Cart is empty")}</div>
              ) : (
                <div className="max-h-[60vh] overflow-y-auto space-y-3">
                  {cart.map((ci) => (
                    <div key={ci.id} className="flex items-center justify-between border-b pb-3 text-xs">
                      <div className="flex items-center gap-3">
                        <img src={ci.color.images[0]} alt="" className="h-12 w-10 rounded-lg object-cover" />
                        <div>
                          <div className="font-bold text-[#1c1917]">{ci.product.nameAr}</div>
                          <div className="text-[10px] text-stone-500">
                            اللون: {ci.color.nameAr} | المقاس: {ci.size}
                          </div>
                          <div className="font-mono font-bold text-[#1c1917] mt-0.5">{ci.unitPrice.toFixed(2)} د.أ</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button onClick={() => handleUpdateCartQty(ci.id, -1)} className="h-6 w-6 rounded border font-bold">
                          -
                        </button>
                        <span className="font-mono font-bold">{ci.quantity}</span>
                        <button onClick={() => handleUpdateCartQty(ci.id, 1)} className="h-6 w-6 rounded border font-bold">
                          +
                        </button>
                        <button onClick={() => handleRemoveCartItem(ci.id)} className="text-red-500 ml-2 font-bold">
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t pt-4 space-y-3">
                <div className="flex justify-between text-xs font-bold">
                  <span>المجموع الفرعي:</span>
                  <span className="font-mono">{cartSubtotal.toFixed(2)} د.أ</span>
                </div>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setCheckoutProductDirect(null);
                    setIsCheckoutModalOpen(true);
                  }}
                  className="w-full rounded-xl bg-[#1c1917] py-3 text-xs font-bold text-white shadow-lg hover:bg-stone-800"
                >
                  {t("متابعة للشراء وتثبيت الطلب 🛍️", "Proceed to Checkout")}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* نافذة الشراء والتثبيت النهائي */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-serif text-lg font-bold text-[#1c1917]">🛍️ {t("تأكيد وتثبيت الطلب", "Checkout Order")}</h3>
              <button onClick={() => setIsCheckoutModalOpen(false)} className="text-lg font-bold text-stone-400">
                ✕
              </button>
            </div>

            {!orderConfirmed ? (
              <div className="space-y-4">
                <input
                  placeholder={t("اسمك الكامل", "Full Name")}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl border p-2.5 text-xs"
                />
                <input
                  placeholder={t("رقم الهاتف (مثال: 0790000000)", "Phone Number")}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-xl border p-2.5 text-xs font-mono"
                />

                <select
                  value={customerCity}
                  onChange={(e) => setCustomerCity(e.target.value)}
                  className="w-full rounded-xl border p-2.5 text-xs bg-white font-bold"
                >
                  {CITIES_JORDAN.map((c) => (
                    <option key={c.nameAr} value={c.nameAr}>
                      {c.nameAr} (توصيل {c.fee.toFixed(2)} د.أ)
                    </option>
                  ))}
                </select>

                <input
                  placeholder={t("العنوان التفصيلي والشارع", "Address & Street")}
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full rounded-xl border p-2.5 text-xs"
                />

                {/* طرق الدفع المتاحة */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-stone-700">{t("طريقة الدفع المفضل:", "Payment Method:")}</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as "cod" | "cliq" | "zain" | "card")}
                    className="w-full rounded-xl border p-2.5 text-xs bg-white font-bold"
                  >
                    <option value="cod">💵 الدفع عند الاستلام (COD)</option>
                    <option value="cliq">📲 تحويل كليك (CliQ)</option>
                    <option value="zain">📱 زين كاش (Zain Cash)</option>
                    <option value="card">💳 بطاقة ائتمان (Visa / Mastercard)</option>
                  </select>

                  {paymentMethod !== "cod" && (
                    <input
                      placeholder="رقم العملية / القيد الحركي (Transaction Ref)"
                      value={paymentTxRef}
                      onChange={(e) => setPaymentTxRef(e.target.value)}
                      className="w-full rounded-xl border p-2 text-xs font-mono"
                    />
                  )}
                </div>

                <div className="border-t pt-3 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-stone-500">الإجمالي الشامل للتوصيل:</div>
                    <div className="text-lg font-bold text-[#1c1917]">
                      {(cartSubtotal + selectedCityObj.fee - (cartSubtotal * discountPercent) / 100).toFixed(2)} د.أ
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleFinalizeOrder(true)}
                      disabled={isSubmittingCheckout}
                      className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow"
                    >
                      📲 عبر الواتساب
                    </button>
                    <button
                      onClick={() => handleFinalizeOrder(false)}
                      disabled={isSubmittingCheckout}
                      className="rounded-xl bg-[#1c1917] px-4 py-2.5 text-xs font-bold text-white shadow"
                    >
                      ✅ تثبيت بالموقع
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
                  ✓
                </div>
                <h4 className="font-serif text-xl font-bold">{t("تم تثبيت طلبك بنجاح!", "Order Confirmed!")}</h4>
                <p className="text-xs text-stone-500 font-mono">رقم الطلب: {lastOrderRecord?.id}</p>

                {lastOrderRecord && (
                  <button
                    onClick={() => handlePrintInvoice(lastOrderRecord)}
                    className="rounded-xl bg-[#1c1917] px-6 py-2.5 text-xs font-bold text-white shadow-lg flex items-center gap-2 mx-auto"
                  >
                    🖨️ طباعة الفاتورة الفاخرة
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* نافذة تتبع الطلب الآمنة */}
      {isTrackModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-serif text-lg font-bold text-[#1c1917]">📍 {t("تتبع حالة الطلب", "Track Order")}</h3>
              <button onClick={() => setIsTrackModalOpen(false)} className="text-stone-400 font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleSecureTrackOrder} className="space-y-3">
              <input
                placeholder={t("رقم الطلب (مثال: LH-1001)", "Order ID")}
                value={trackOrderIdInput}
                onChange={(e) => setTrackOrderIdInput(e.target.value)}
                className="w-full rounded-xl border p-2.5 text-xs font-mono uppercase"
              />
              <input
                placeholder={t("رقم الهاتف المسجل بالطلب", "Registered Phone")}
                value={trackPhoneInput}
                onChange={(e) => setTrackPhoneInput(e.target.value)}
                className="w-full rounded-xl border p-2.5 text-xs font-mono"
              />
              {trackErrorMessage && <div className="text-xs text-red-600 font-bold bg-red-50 p-2.5 rounded-xl border border-red-200">{trackErrorMessage}</div>}
              <button type="submit" className="w-full rounded-xl bg-[#1c1917] py-2.5 text-xs font-bold text-white shadow">
                بحث وتتبع 🔍
              </button>
            </form>

            {trackedOrder && (
              <div className="rounded-xl border p-4 bg-stone-50 space-y-2 text-xs">
                <div className="flex justify-between font-bold border-b pb-2">
                  <span>طلب رقم: {trackedOrder.id}</span>
                  <span className="text-emerald-700">الحالة: {trackedOrder.status}</span>
                </div>
                <div>الزبون: {trackedOrder.customerName}</div>
                <div>العنوان: {trackedOrder.city} - {trackedOrder.address}</div>
                <div className="font-mono font-bold text-sm text-[#1c1917] pt-2">الإجمالي: {trackedOrder.total.toFixed(2)} د.أ</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* معارض الصور المكبرة Lightbox */}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setLightboxImage(null)}>
          <img src={lightboxImage} alt="" className="max-h-[90vh] max-w-[90vw] object-contain rounded-xl" />
        </div>
      )}
    </div>
  );
}
