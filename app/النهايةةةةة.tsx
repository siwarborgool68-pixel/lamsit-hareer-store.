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
  is_hidden?: boolean;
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

// تثبيت سعر التوصيل ليكون 2.0 دينار لجميع المحافظات بدون استثناء
export const CITIES_JORDAN: CityOption[] = [
  { nameAr: "عمان (العاصمة)", nameEn: "Amman", fee: 2.0 },
  { nameAr: "الزرقاء", nameEn: "Zarqa", fee: 2.0 },
  { nameAr: "إربد", nameEn: "Irbid", fee: 2.0 },
  { nameAr: "السلط / البلقاء", nameEn: "Salt", fee: 2.0 },
  { nameAr: "مادبا", nameEn: "Madaba", fee: 2.0 },
  { nameAr: "جرش", nameEn: "Jerash", fee: 2.0 },
  { nameAr: "عجلون", nameEn: "Ajloun", fee: 2.0 },
  { nameAr: "الكرك", nameEn: "Karak", fee: 2.0 },
  { nameAr: "الطفيلة", nameEn: "Tafilah", fee: 2.0 },
  { nameAr: "معان", nameEn: "Maan", fee: 2.0 },
  { nameAr: "العقبة", nameEn: "Aqaba", fee: 2.0 },
  { nameAr: "المفرق", nameEn: "Mafraq", fee: 2.0 },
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
    is_hidden: false,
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
    is_hidden: false,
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
    is_hidden: false,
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

const SUPABASE_ANON_KEY = "sb_publishable_XMP7mjb09lDMzLvSlVI_2A_Qkss7nRS";

const getSupabaseClient = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || SUPABASE_ANON_KEY;
  if (url && key) {
    try {
      return createClient(url, key);
    } catch {
      return null;
    }
  }
  return null;
};

export const uploadStoreMedia = async (file: File): Promise<string | null> => {
  try {
    const client = getSupabaseClient();
    if (client) {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
      const filePath = `store-media/${fileName}`;
      const { error } = await client.storage.from("store-media").upload(filePath, file);
      if (!error) {
        const { data } = client.storage.from("store-media").getPublicUrl(filePath);
        if (data?.publicUrl) return data.publicUrl;
      }
    }
  } catch (e) {
    console.log("Supabase storage upload note:", e);
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
};

export default function LuxuryFashionStoreV7() {
  const [lang, setLang] = useState<"ar" | "en">("ar");

  // الإدارة والأمان السحابي (دخول الإدارة مفتوح بشكل مباشر لراحة المستخدم)
  const [adminMode, setAdminMode] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(true);
  const [adminPasswordInput, setAdminPasswordInput] = useState("123456");
  const [loginError, setLoginError] = useState("");
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [activeAdminTab, setActiveAdminTab] = useState<
    "orders" | "products" | "inventory" | "analytics" | "expenses" | "categories" | "coupons" | "theme" | "email" | "cloud" | "backup"
  >("products");
  const [loaded, setLoaded] = useState(false);
  const [showAnnouncementBar, setShowAnnouncementBar] = useState(true);
  const [announcementTextAr, setAnnouncementTextAr] = useState("أهلاً بكم في متجر لمسة حرير - أزياء فاخرة وتوصيل لكافة المحافظات");
  const [announcementTextEn, setAnnouncementTextEn] = useState("Welcome to Lamsat Hareer - Fine Apparel & Fast Delivery Across Jordan");

  // 1. الهوية وتخصيص المظهر الشامل
  const [brandNameAr, setBrandNameAr] = useState("لمسة حرير");
  const [brandNameEn, setBrandNameEn] = useState("LAMSAT HAREER");
  const [taglineAr, setTaglineAr] = useState("تشكيلة الأزياء الراقية والمصممة بحرفية عالية");
  const [taglineEn, setTaglineEn] = useState("Exquisite Apparel Collections & Fine Tailoring");
  const [primaryColor, setPrimaryColor] = useState("#1c1917");
  const [bgColor, setBgColor] = useState("#faf8f5");
  const [heroBgImage, setHeroBgImage] = useState(
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600&auto=format&fit=crop"
  );
  const [heroTitleAr, setHeroTitleAr] = useState("أناقة استثنائية لكافة المناسبات");
  const [heroTitleEn, setHeroTitleEn] = useState("Timeless Elegance & Contemporary Fashion");
  const [whatsapp, setWhatsapp] = useState("962790000000");

  // 2. البيانات السحابية (المنتجات، الطلبات، المصاريف، الفئات)
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(INITIAL_EXPENSES);
  const [flaggedPhones, setFlaggedPhones] = useState<string[]>(["0791112233"]);
  const [newOrderAlert, setNewOrderAlert] = useState<string | null>(null);

  // 3. سلة المشتريات التفاعلية
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // 4. حالة الواجهة الرئيسية والبحث والفلترة
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedColorMap, setSelectedColorMap] = useState<{ [productId: number]: number }>({});
  const [selectedSizeMap, setSelectedSizeMap] = useState<{ [productId: number]: string }>({});
  const [selectedQtyMap, setSelectedQtyMap] = useState<{ [productId: number]: number }>({});
  const [selectedImageIdxMap, setSelectedImageIdxMap] = useState<{ [productId: number]: number }>({});

  // 5. النوافذ التفاعلية والمعاينة
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [trackOrderIdInput, setTrackOrderIdInput] = useState("");
  const [trackPhoneInput, setTrackPhoneInput] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<OrderRecord | null>(null);
  const [trackErrorMessage, setTrackErrorMessage] = useState("");
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);

  // 6. إتمام الطلب الشراء (Checkout State)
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

  // 7. نماذج لوحة التحكم والإدارة (إضافة وتعديل المنتجات بأكثر من لون وصورة)
  const [editingId, setEditingId] = useState<number | null>(null);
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
    is_hidden: false,
    colors: [
      {
        id: 1,
        nameAr: "أسود فاخر",
        nameEn: "Midnight Black",
        hex: "#18181b",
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

  const [adminColorTab, setAdminColorTab] = useState(0);
  const [newImageUrlInput, setNewImageUrlInput] = useState("");
  const [newColorNameAr, setNewColorNameAr] = useState("");
  const [newColorHex, setNewColorHex] = useState("#000000");
  const [newSizeInput, setNewSizeInput] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  // نماذج الأقسام والكوبونات والمصاريف
  const [newCatId, setNewCatId] = useState("");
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

      try {
        const savedCart = localStorage.getItem("lux_store_cart_v8");
        const savedProducts = localStorage.getItem("lux_store_prods_v8");
        const savedOrders = localStorage.getItem("lux_store_orders_v8");
        const savedExpenses = localStorage.getItem("lux_store_expenses_v8");
        const savedCategories = localStorage.getItem("lux_store_cats_v8");
        const savedCoupons = localStorage.getItem("lux_store_coupons_v8");
        const savedBrandAr = localStorage.getItem("lux_store_brand_ar");
        const savedBrandEn = localStorage.getItem("lux_store_brand_en");
        const savedPhone = localStorage.getItem("lux_store_whatsapp");
        const savedBg = localStorage.getItem("lux_store_bg");
        const savedPrimary = localStorage.getItem("lux_store_primary");
        const savedHeroBg = localStorage.getItem("lux_store_hero_bg");

        if (savedCart) setCart(JSON.parse(savedCart));
        if (savedProducts) setProducts(JSON.parse(savedProducts));
        if (savedOrders) setOrders(JSON.parse(savedOrders));
        if (savedExpenses) setExpenses(JSON.parse(savedExpenses));
        if (savedCategories) setCategories(JSON.parse(savedCategories));
        if (savedCoupons) setCoupons(JSON.parse(savedCoupons));
        if (savedBrandAr) setBrandNameAr(savedBrandAr);
        if (savedBrandEn) setBrandNameEn(savedBrandEn);
        if (savedPhone) setWhatsapp(savedPhone);
        if (savedBg) setBgColor(savedBg);
        if (savedPrimary) setPrimaryColor(savedPrimary);
        if (savedHeroBg) setHeroBgImage(savedHeroBg);
        const savedAnnShow = localStorage.getItem("lux_store_ann_show");
        const savedAnnAr = localStorage.getItem("lux_store_ann_ar");
        const savedAnnEn = localStorage.getItem("lux_store_ann_en");
        if (savedAnnShow !== null) setShowAnnouncementBar(JSON.parse(savedAnnShow));
        if (savedAnnAr) setAnnouncementTextAr(savedAnnAr);
        if (savedAnnEn) setAnnouncementTextEn(savedAnnEn);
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
      localStorage.setItem("lux_store_cart_v8", JSON.stringify(cart));
      localStorage.setItem("lux_store_prods_v8", JSON.stringify(products));
      localStorage.setItem("lux_store_orders_v8", JSON.stringify(orders));
      localStorage.setItem("lux_store_expenses_v8", JSON.stringify(expenses));
      localStorage.setItem("lux_store_cats_v8", JSON.stringify(categories));
      localStorage.setItem("lux_store_coupons_v8", JSON.stringify(coupons));
      localStorage.setItem("lux_store_brand_ar", brandNameAr);
      localStorage.setItem("lux_store_brand_en", brandNameEn);
      localStorage.setItem("lux_store_whatsapp", whatsapp);
      localStorage.setItem("lux_store_bg", bgColor);
      localStorage.setItem("lux_store_primary", primaryColor);
      localStorage.setItem("lux_store_hero_bg", heroBgImage);
      localStorage.setItem("lux_store_ann_show", JSON.stringify(showAnnouncementBar));
      localStorage.setItem("lux_store_ann_ar", announcementTextAr);
      localStorage.setItem("lux_store_ann_en", announcementTextEn);
    }
  }, [products, orders, expenses, cart, categories, coupons, brandNameAr, brandNameEn, whatsapp, primaryColor, bgColor, heroBgImage, loaded]);

  // الترجمة المباشرة
  const t = (ar: string, en: string) => (lang === "ar" ? ar : en);

  // تشغيل تنبيه صوتي فوري عند تثبيت الطلب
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
      console.log("Audio alert blocked");
    }
  };

  // المجموع الفرعي والخصوم التلقائية
  const selectedCityObj = useMemo(() => {
    return CITIES_JORDAN.find((c) => c.nameAr === customerCity) || CITIES_JORDAN[0];
  }, [customerCity]);

  // خصم 10% تلقائي لأول طلب بقيمة 40 دينار أو أكثر
  const autoDiscountInfo = useMemo(() => {
    const items = checkoutProductDirect ? [checkoutProductDirect] : cart;
    const currentSubtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const isAutoDiscountEligible = currentSubtotal >= 1000;
    
    let effectivePercent = discountPercent;
    if (isAutoDiscountEligible && discountPercent === 0) {
      effectivePercent = 10; // خصم تلقائي 10% لأول طلب فوق 1000 دينار
    }
    
    return {
      currentSubtotal,
      isAutoDiscountEligible,
      effectivePercent,
    };
  }, [cart, checkoutProductDirect, discountPercent]);

  // إضافة عنصر للسلة
  const handleAddToCart = (product: Product, customColor?: ColorVariant, customSize?: string) => {
    const color = customColor || product.colors[selectedColorMap[product.id] || 0] || product.colors[0];
    const size = customSize || selectedSizeMap[product.id] || product.sizes[0] || "M";
    const quantity = selectedQtyMap[product.id] || 1;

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
        const newQty = updated[existingIdx].quantity + quantity;
        if (newQty > variantStock) {
          alert(lang === "ar" ? `الكمية القصوى المتوفرة في المخزون هي ${variantStock}` : `Maximum available stock is ${variantStock}`);
          return prevCart;
        }
        updated[existingIdx].quantity = newQty;
        return updated;
      }

      const costPrice = color.sizesStock?.find((s) => s.size === size)?.costPriceJOD ?? product.costPriceJOD ?? 0;

      return [
        ...prevCart,
        {
          id: itemKey,
          product,
          color,
          size,
          quantity,
          unitPrice: product.priceJOD,
          costPrice,
        },
      ];
    });

    setIsCartOpen(true);
  };

  // تطبيق كود الخصم
  const handleApplyCoupon = (e: FormEvent) => {
    e.preventDefault();
    const found = coupons.find((c) => c.code.trim().toUpperCase() === appliedCouponCode.trim().toUpperCase());
    if (found) {
      setDiscountPercent(found.discountPercent);
      alert(lang === "ar" ? `تم تطبيق خصم ${found.discountPercent}% بنجاح!` : `Discount ${found.discountPercent}% applied!`);
    } else {
      alert(lang === "ar" ? "كود الخصم غير صحيح" : "Invalid coupon code");
    }
  };

  // ==========================================
  // تثبيت ومعالجة الطلب الشراء (Fix Checkout Submit)
  // ==========================================
  const handleSubmitCheckout = async (e: FormEvent) => {
    e.preventDefault();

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
    const orderDeliveryFee = selectedCityObj.fee; // 2.0 JOD لجميع المحافظات
    const orderDiscount = (orderSubtotal * autoDiscountInfo.effectivePercent) / 100;
    const orderGrandTotal = Math.max(0, orderSubtotal - orderDiscount + orderDeliveryFee);
    const orderNetProfit = orderGrandTotal - orderCOGS - orderDeliveryFee;

    const newOrderId = `LH-${1000 + orders.length + 1}`;

    const orderRecord: OrderRecord = {
      id: newOrderId,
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

    // مزامنة الطلب مع Supabase
    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from("orders").insert([orderRecord]);
      } catch (err) {
        console.log("Supabase insert note:", err);
      }
    }

    setOrders((prev) => [orderRecord, ...prev]);
    setLastOrderRecord(orderRecord);
    setOrderConfirmed(true);
    setIsSubmittingCheckout(false);
    playAlertSound();
    setNewOrderAlert(lang === "ar" ? `طلب جديد رقم ${orderRecord.id} من ${customerName}!` : `New Order ${orderRecord.id} from ${customerName}!`);

    // خصم المخزون التفصيلي لكل مقاس ولون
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

    // تفريغ السلة
    if (!checkoutProductDirect) setCart([]);
    setCheckoutProductDirect(null);
  };

  // ==========================================
  // حفظ وتحديث منتج (دعم كامل لأكثر من لون وصورة)
  // ==========================================
  const handleSaveProduct = (e: FormEvent) => {
    e.preventDefault();

    if (!form.nameAr || !form.priceJOD) {
      alert(lang === "ar" ? "يرجى تعبئة اسم المنتج والسعر" : "Please fill in product name and price");
      return;
    }

    // حساب إجمالي المخزون من الألوان والمقاسات
    const computedStock = (form.colors || []).reduce((sum, col) => {
      const colStock = (col.sizesStock || []).reduce((s, sz) => s + sz.stock, 0);
      return sum + colStock;
    }, 0);

    if (editingId) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingId
            ? {
                ...(p as Product),
                ...form,
                stock: computedStock || form.stock || 0,
                colors: form.colors as ColorVariant[],
              }
            : p
        )
      );
      alert(lang === "ar" ? "تم تعديل المنتج بنجاح!" : "Product updated successfully!");
    } else {
      const newProd: Product = {
        id: Date.now(),
        nameAr: form.nameAr || "منتج جديد",
        nameEn: form.nameEn || "New Product",
        descAr: form.descAr || "",
        descEn: form.descEn || "",
        code: form.code || `LH-${Math.floor(100 + Math.random() * 900)}`,
        category: form.category || "silk",
        sizes: form.sizes || ["S", "M", "L", "XL"],
        priceJOD: Number(form.priceJOD) || 0,
        originalPriceJOD: Number(form.originalPriceJOD) || 0,
        costPriceJOD: Number(form.costPriceJOD) || 0,
        stock: computedStock || Number(form.stock) || 10,
        views: 0,
        totalSalesCount: 0,
        is_hidden: false,
        colors: form.colors as ColorVariant[],
      };
      setProducts((prev) => [newProd, ...prev]);
      alert(lang === "ar" ? "تم إضافة المنتج الجديد بنجاح!" : "New product added!");
    }

    // اعادة ضبط النموذج
    setEditingId(null);
    setForm({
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
      is_hidden: false,
      colors: [
        {
          id: 1,
          nameAr: "أسود فاخر",
          nameEn: "Midnight Black",
          hex: "#18181b",
          images: ["https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop"],
          sizesStock: [
            { size: "S", stock: 5, costPriceJOD: 0 },
            { size: "M", stock: 5, costPriceJOD: 0 },
            { size: "L", stock: 5, costPriceJOD: 0 },
          ],
        },
      ],
    });
  };

  // فلترة المنتجات للزبائن (مع استبعاد المخفية)
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (!adminMode && p.is_hidden) return false;
      const matchesSearch =
        p.nameAr.toLowerCase().includes(search.toLowerCase()) ||
        p.nameEn.toLowerCase().includes(search.toLowerCase()) ||
        p.code.toLowerCase().includes(search.toLowerCase());
      const matchesCat = selectedCategory === "all" || p.category === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [products, search, selectedCategory, adminMode]);

  return (
    <div className={`min-[#1c1917] flex flex-col dir-${lang === "ar" ? "rtl" : "ltr"}`} style={{ backgroundColor: bgColor, color: primaryColor }}>
      {/* ------------------------------------------ */}
      {/* ------------------------------------------ */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold font-serif tracking-tight" style={{ color: primaryColor }}>
              {lang === "ar" ? brandNameAr : brandNameEn}
            </span>
            <span className="hidden sm:inline-block rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-semibold text-stone-600">
              {t("المتجر السحابي المطور", "Cloud Luxe V8")}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* زر التبديل المباشر بين رؤية المتجر ولوحة الإدارة */}
            <button
              onClick={() => setAdminMode(!adminMode)}
              className="rounded-full bg-[#1c1917] px-4 py-1.5 text-xs font-bold text-white shadow-md hover:bg-stone-800 transition"
            >
              {adminMode ? t("🛍️ العودة للمتجر", "🛍️ View Store") : t("⚙️ لوحة الإدارة المطلقة", "⚙️ Admin Panel")}
            </button>

            <button onClick={() => setLang(lang === "ar" ? "en" : "ar")} className="text-xs font-bold text-stone-600 hover:text-black">
              {lang === "ar" ? "English" : "العربية"}
            </button>

            {!adminMode && (
              <button onClick={() => setIsCartOpen(true)} className="relative p-2 text-stone-800 hover:text-black">
                🛒
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">
                    {cart.reduce((s, i) => s + i.quantity, 0)}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ------------------------------------------ */}
      {/* ------------------------------------------ */}
      {!adminMode && (
        <section className="relative flex h-[320px] md:h-[380px] items-center justify-center overflow-hidden bg-stone-900 text-white text-center">
          <img src={heroBgImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="relative z-10 mx-auto max-w-3xl px-6">
            <h1 className="font-serif text-3xl font-light md:text-5xl tracking-tight leading-tight">
              {lang === "ar" ? heroTitleAr : heroTitleEn}
            </h1>
            <p className="mt-3 text-xs md:text-sm text-stone-200 max-w-xl mx-auto font-light">
              {lang === "ar" ? taglineAr : taglineEn}
            </p>

            {/* تنبيه كود الخصم التلقائي */}
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-500/90 px-4 py-1.5 text-xs font-bold text-black shadow-lg">
            </div>
          </div>
        </section>
      )

      {/* ------------------------------------------ */}
      {/* لوحة التحكم والإدارة الشاملة (Admin Panel) */}
      {/* ------------------------------------------ */}
      {adminMode ? (
        <div className="mx-auto max-w-7xl px-4 py-8 space-y-6 w-full">
          <div className="flex flex-wrap items-center justify-between border-b pb-4 gap-4">
            <div>
              <h1 className="text-2xl font-bold font-serif">{t("لوحة تحكم متجر لمسة حرير المطلقة", "Lamsat Hareer Admin Panel")}</h1>
              <p className="text-xs text-stone-500">{t("تحكم كامل بالمنتجات، الألوان، الصور، الأقسام، الكوبونات، والمظهر", "Full Control Over Products, Colors, Images, Categories & Theme")}</p>
            </div>

            {/* نُسَب التنقل بين تبويبات الإدارة */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: "products", labelAr: "📦 المنتجات", labelEn: "Products" },
                { id: "inventory", labelAr: "📊 المخزون", labelEn: "Inventory" },
                { id: "categories", labelAr: "🏷️ الأقسام", labelEn: "Categories" },
                { id: "coupons", labelAr: "🎟️ الكوبونات", labelEn: "Coupons" },
                { id: "orders", labelAr: "📑 الطلبات", labelEn: "Orders" },
                { id: "expenses", labelAr: "💰 المصاريف", labelEn: "Expenses" },
                { id: "theme", labelAr: "🎨 الهوية والمظهر", labelEn: "Theme" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveAdminTab(tab.id as any)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    activeAdminTab === tab.id ? "bg-[#1c1917] text-white shadow-md" : "bg-white text-stone-700 border hover:bg-stone-100"
                  }`}
                >
                  {t(tab.labelAr, tab.labelEn)}
                </button>
              ))}
            </div>
          </div>

          {/* 1. تبويب إدارة المنتجات (إضافة/تعديل/حذف/إخفاء + متعدد الألوان والصور) */}
          {activeAdminTab === "products" && (
            <div className="grid gap-8 lg:grid-cols-12">
              {/* نموذج إضافة وتعديل المنتجات */}
              <div className="lg:col-span-5 rounded-2xl border bg-white p-6 shadow-sm space-y-6">
                <h2 className="text-lg font-bold border-b pb-3">
                  {editingId ? t("✏️ تعديل المنتج الحالي", "Edit Product") : t("➕ إضافة منتج جديد", "Add New Product")}
                </h2>

                <form onSubmit={handleSaveProduct} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">{t("اسم المنتج (عربي)*", "Name Ar")}</label>
                      <input
                        type="text"
                        required
                        value={form.nameAr || ""}
                        onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                        className="w-full rounded-xl border p-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">{t("اسم المنتج (إنجليزي)", "Name En")}</label>
                      <input
                        type="text"
                        value={form.nameEn || ""}
                        onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                        className="w-full rounded-xl border p-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">{t("السعر (د.أ)*", "Price JOD")}</label>
                      <input
                        type="number"
                        step="0.1"
                        required
                        value={form.priceJOD || 0}
                        onChange={(e) => setForm({ ...form, priceJOD: parseFloat(e.target.value) || 0 })}
                        className="w-full rounded-xl border p-2 text-xs font-bold text-amber-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">{t("السعر الأصلي", "Original Price")}</label>
                      <input
                        type="number"
                        step="0.1"
                        value={form.originalPriceJOD || 0}
                        onChange={(e) => setForm({ ...form, originalPriceJOD: parseFloat(e.target.value) || 0 })}
                        className="w-full rounded-xl border p-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">{t("التكلفة (COGS)", "Cost Price")}</label>
                      <input
                        type="number"
                        step="0.1"
                        value={form.costPriceJOD || 0}
                        onChange={(e) => setForm({ ...form, costPriceJOD: parseFloat(e.target.value) || 0 })}
                        className="w-full rounded-xl border p-2 text-xs text-stone-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">{t("القسم", "Category")}</label>
                      <select
                        value={form.category || "silk"}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className="w-full rounded-xl border p-2 text-xs"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nameAr}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">{t("رمز المنتج (Code)", "Code")}</label>
                      <input
                        type="text"
                        value={form.code || ""}
                        onChange={(e) => setForm({ ...form, code: e.target.value })}
                        className="w-full rounded-xl border p-2 text-xs font-mono"
                      />
                    </div>
                  </div>

                  {/* ---------------------------------- */}
                  {/* قسم التحكم بالألوان المتعددة والصور */}
                  {/* ---------------------------------- */}
                  <div className="border-t pt-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-stone-800">🎨 {t("ألوان المنتج والصور والمخزون", "Product Colors & Stock")}</label>
                      <button
                        type="button"
                        onClick={() => {
                          const newCol: ColorVariant = {
                            id: Date.now(),
                            nameAr: newColorNameAr || "لون جديد",
                            nameEn: "New Color",
                            hex: newColorHex || "#000000",
                            images: ["https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop"],
                            sizesStock: [
                              { size: "S", stock: 5, costPriceJOD: form.costPriceJOD || 0 },
                              { size: "M", stock: 5, costPriceJOD: form.costPriceJOD || 0 },
                              { size: "L", stock: 5, costPriceJOD: form.costPriceJOD || 0 },
                            ],
                          };
                          setForm({ ...form, colors: [...(form.colors || []), newCol] });
                          setAdminColorTab((form.colors || []).length);
                        }}
                        className="rounded-lg bg-stone-900 px-2.5 py-1 text-[10px] font-bold text-white"
                      >
                        + {t("إضافة لون جديد", "Add Color")}
                      </button>
                    </div>

                    {/* تبويبات الألوان */}
                    <div className="flex flex-wrap gap-1.5 border-b pb-2">
                      {(form.colors || []).map((col, idx) => (
                        <button
                          type="button"
                          key={col.id || idx}
                          onClick={() => setAdminColorTab(idx)}
                          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                            adminColorTab === idx ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-700"
                          }`}
                        >
                          <span className="h-3 w-3 rounded-full border" style={{ backgroundColor: col.hex }} />
                          {col.nameAr}
                        </button>
                      ))}
                    </div>

                    {/* تفاصيل اللون المنسق الحالي */}
                    {(form.colors || [])[adminColorTab] && (
                      <div className="space-y-3 bg-stone-50 p-3 rounded-xl border text-xs">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="اسم اللون بالعربي"
                            value={(form.colors || [])[adminColorTab].nameAr}
                            onChange={(e) => {
                              const updated = [...(form.colors || [])];
                              updated[adminColorTab].nameAr = e.target.value;
                              setForm({ ...form, colors: updated });
                            }}
                            className="rounded-lg border p-1.5"
                          />
                          <input
                            type="color"
                            value={(form.colors || [])[adminColorTab].hex}
                            onChange={(e) => {
                              const updated = [...(form.colors || [])];
                              updated[adminColorTab].hex = e.target.value;
                              setForm({ ...form, colors: updated });
                            }}
                            className="h-8 w-full rounded-lg border p-0.5 cursor-pointer"
                          />
                        </div>

                        {/* الصور الخاصة بهذا اللون */}
                        <div>
                          <label className="block text-[11px] font-bold mb-1">🖼️ {t("صور هذا اللون (يمكنك إضافة أكثر من صورة)", "Color Images")}</label>
                          <div className="flex flex-wrap gap-2 mb-2">
                            {((form.colors || [])[adminColorTab].images || []).map((img, imgIdx) => (
                              <div key={imgIdx} className="relative group h-14 w-14 rounded-lg overflow-hidden border">
                                <img src={img} alt="" className="h-full w-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = [...(form.colors || [])];
                                    updated[adminColorTab].images.splice(imgIdx, 1);
                                    setForm({ ...form, colors: updated });
                                  }}
                                  className="absolute inset-0 bg-red-900/80 text-white font-bold opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs transition"
                                >
                                  ❌
                                </button>
                              </div>
                            ))}
                          </div>

                          {/* رفع صورة من الجهاز أو إضافة رابط */}
                          <div className="space-y-2">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                setUploadingImage(true);
                                const url = await uploadStoreMedia(file);
                                setUploadingImage(false);
                                if (url) {
                                  const updated = [...(form.colors || [])];
                                  updated[adminColorTab].images.push(url);
                                  setForm({ ...form, colors: updated });
                                }
                              }}
                              className="block w-full text-[10px] text-stone-500 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-stone-900 file:text-white"
                            />
                            {uploadingImage && <p className="text-[10px] text-amber-600 font-bold">جاري رفع الصورة...</p>}
                          </div>
                        </div>

                        {/* المخزون والمقاسات لهذا اللون */}
                        <div>
                          <label className="block text-[11px] font-bold mb-1">📏 {t("كميات المخزون حسب المقاس", "Sizes Stock")}</label>
                          <div className="space-y-1.5">
                            {((form.colors || [])[adminColorTab].sizesStock || []).map((sz, szIdx) => (
                              <div key={szIdx} className="flex items-center gap-2">
                                <span className="w-8 font-mono font-bold text-stone-700">{sz.size}</span>
                                <input
                                  type="number"
                                  placeholder="الكمية"
                                  value={sz.stock}
                                  onChange={(e) => {
                                    const updated = [...(form.colors || [])];
                                    if (updated[adminColorTab].sizesStock) {
                                      updated[adminColorTab].sizesStock![szIdx].stock = parseInt(e.target.value) || 0;
                                    }
                                    setForm({ ...form, colors: updated });
                                  }}
                                  className="w-20 rounded-md border p-1 text-center font-bold"
                                />
                                <span className="text-[10px] text-stone-400">قطعة</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 flex gap-2">
                    <button type="submit" className="flex-1 rounded-xl bg-stone-900 py-3 text-xs font-bold text-white shadow-md hover:bg-stone-800">
                      {editingId ? t("💾 حفظ التعديلات", "Save Changes") : t("➕ إضافة المنتج الآن", "Add Product Now")}
                    </button>
                    {editingId && (
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-xl border px-4 py-3 text-xs font-bold text-stone-600 hover:bg-stone-100"
                      >
                        إلغاء
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* قائمة المنتجات الحالية في المتجر (إمكانية التعديل، الحذف، والإخفاء) */}
              <div className="lg:col-span-7 rounded-2xl border bg-white p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <h2 className="text-lg font-bold">{t("📦 كافة المنتجات في المتجر", "Store Products")} ({products.length})</h2>
                </div>

                <div className="space-y-3 max-h-[700px] overflow-y-auto pr-1">
                  {products.map((prod) => (
                    <div key={prod.id} className="flex items-center justify-between rounded-xl border p-3 hover:shadow-md transition">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.colors[0]?.images[0] || "https://via.placeholder.com/100"}
                          alt=""
                          className="h-14 w-14 rounded-lg object-cover border"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-xs text-stone-900">{prod.nameAr}</h3>
                            {prod.is_hidden && (
                              <span className="rounded bg-red-100 px-1.5 py-0.5 text-[9px] font-bold text-red-700">مخفي</span>
                            )}
                          </div>
                          <p className="text-[10px] text-stone-500 font-mono">{prod.code} • السعر: {prod.priceJOD} د.أ</p>
                          <div className="flex gap-1 mt-1">
                            {prod.colors.map((c, i) => (
                              <span key={i} className="h-2.5 w-2.5 rounded-full border" style={{ backgroundColor: c.hex }} />
                            ))}
                            <span className="text-[10px] text-stone-400 mr-2">المخزون الكلي: {prod.stock}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {/* زر التعديل */}
                        <button
                          onClick={() => {
                            setEditingId(prod.id);
                            setForm(prod);
                          }}
                          className="rounded-lg bg-stone-100 p-2 text-xs font-bold text-stone-700 hover:bg-stone-200"
                          title="تعديل"
                        >
                          ✏️
                        </button>

                        {/* زر الإخفاء / الإظهار */}
                        <button
                          onClick={() => {
                            setProducts((prev) =>
                              prev.map((p) => (p.id === prod.id ? { ...p, is_hidden: !p.is_hidden } : p))
                            );
                          }}
                          className={`rounded-lg p-2 text-xs font-bold ${
                            prod.is_hidden ? "bg-amber-100 text-amber-800" : "bg-stone-100 text-stone-700"
                          }`}
                          title={prod.is_hidden ? "إظهار للمترين" : "إخفاء عن الزبائن"}
                        >
                          {prod.is_hidden ? "👁️‍🗨️" : "👁️"}
                        </button>

                        {/* زر الحذف */}
                        <button
                          onClick={() => {
                            if (confirm("هل أنت تأكد من رغبتك بحذف هذا المنتج نهائياً؟")) {
                              setProducts((prev) => prev.filter((p) => p.id !== prod.id));
                            }
                          }}
                          className="rounded-lg bg-red-50 p-2 text-xs font-bold text-red-600 hover:bg-red-100"
                          title="حذف"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. تبويب المخزون التفصيلي (Inventory) */}
          {activeAdminTab === "inventory" && (
            <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold border-b pb-3">📊 {t("إدارة الكميات والمخزون المباشر", "Inventory Management")}</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-stone-50 border-b text-stone-600 font-bold">
                    <tr>
                      <th className="p-3">المنتج</th>
                      <th className="p-3">اللون</th>
                      <th className="p-3">المقاس</th>
                      <th className="p-3 text-center">الكمية بالمخزون</th>
                      <th className="p-3 text-center">الإجراء السريع</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {products.flatMap((prod) =>
                      prod.colors.flatMap((col) =>
                        (col.sizesStock || []).map((sz, szIdx) => (
                          <tr key={`${prod.id}-${col.id}-${sz.size}`}>
                            <td className="p-3 font-bold text-stone-800">{prod.nameAr}</td>
                            <td className="p-3">
                              <span className="inline-flex items-center gap-1">
                                <span className="h-3 w-3 rounded-full border" style={{ backgroundColor: col.hex }} />
                                {col.nameAr}
                              </span>
                            </td>
                            <td className="p-3 font-mono font-bold">{sz.size}</td>
                            <td className="p-3 text-center font-bold text-amber-700 text-sm">{sz.stock}</td>
                            <td className="p-3 text-center">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    setProducts((prev) =>
                                      prev.map((p) => {
                                        if (p.id !== prod.id) return p;
                                        const updatedColors = p.colors.map((c) => {
                                          if (c.id !== col.id) return c;
                                          const updatedSizes = c.sizesStock?.map((s) =>
                                            s.size === sz.size ? { ...s, stock: s.stock + 1 } : s
                                          );
                                          return { ...c, sizesStock: updatedSizes };
                                        });
                                        return { ...p, stock: p.stock + 1, colors: updatedColors };
                                      })
                                    );
                                  }}
                                  className="rounded bg-stone-100 px-2 py-1 font-bold text-stone-800 hover:bg-stone-200"
                                >
                                  +
                                </button>
                                <button
                                  onClick={() => {
                                    setProducts((prev) =>
                                      prev.map((p) => {
                                        if (p.id !== prod.id) return p;
                                        const updatedColors = p.colors.map((c) => {
                                          if (c.id !== col.id) return c;
                                          const updatedSizes = c.sizesStock?.map((s) =>
                                            s.size === sz.size ? { ...s, stock: Math.max(0, s.stock - 1) } : s
                                          );
                                          return { ...c, sizesStock: updatedSizes };
                                        });
                                        return { ...p, stock: Math.max(0, p.stock - 1), colors: updatedColors };
                                      })
                                    );
                                  }}
                                  className="rounded bg-stone-100 px-2 py-1 font-bold text-stone-800 hover:bg-stone-200"
                                >
                                  -
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. تبويب إدارة الأقسام والتصنيفات (Categories) */}
          {activeAdminTab === "categories" && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-lg font-bold border-b pb-3">➕ {t("إضافة قسم جديد", "Add Category")}</h2>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="رمز القسم (مثال: abayas)"
                    value={newCatId}
                    onChange={(e) => setNewCatId(e.target.value)}
                    className="w-full rounded-xl border p-2.5 text-xs font-mono"
                  />
                  <input
                    type="text"
                    placeholder="اسم القسم بالعربي (مثال: عبايات فاخرة)"
                    value={newCatAr}
                    onChange={(e) => setNewCatAr(e.target.value)}
                    className="w-full rounded-xl border p-2.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="اسم القسم بالإنجليزي"
                    value={newCatEn}
                    onChange={(e) => setNewCatEn(e.target.value)}
                    className="w-full rounded-xl border p-2.5 text-xs"
                  />
                  <button
                    onClick={() => {
                      if (!newCatId || !newCatAr) return alert("يرجى إدخال البيانات");
                      setCategories([...categories, { id: newCatId, nameAr: newCatAr, nameEn: newCatEn || newCatAr }]);
                      setNewCatId("");
                      setNewCatAr("");
                      setNewCatEn("");
                    }}
                    className="w-full rounded-xl bg-stone-900 py-3 text-xs font-bold text-white shadow hover:bg-stone-800"
                  >
                    إضافة القسم
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-3">
                <h2 className="text-lg font-bold border-b pb-3">🏷️ {t("الأقسام الحالية", "Current Categories")}</h2>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <div key={cat.id} className="flex items-center justify-between rounded-xl border p-3">
                      <div>
                        <span className="font-bold text-xs text-stone-900">{cat.nameAr}</span>
                        <span className="text-[10px] text-stone-400 block font-mono">{cat.id}</span>
                      </div>
                      <button
                        onClick={() => setCategories(categories.filter((c) => c.id !== cat.id))}
                        className="text-xs text-red-600 font-bold hover:underline"
                      >
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. تبويب إدارة الكوبونات (Coupons) */}
          {activeAdminTab === "coupons" && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-lg font-bold border-b pb-3">🎟️ {t("إضافة كود خصم جديد", "Add Coupon")}</h2>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="رمز الخصم (مثال: HAREER20)"
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value)}
                    className="w-full rounded-xl border p-2.5 text-xs font-mono uppercase"
                  />
                  <input
                    type="number"
                    placeholder="نسبة الخصم %"
                    value={newCouponPercent}
                    onChange={(e) => setNewCouponPercent(parseInt(e.target.value) || 0)}
                    className="w-full rounded-xl border p-2.5 text-xs font-bold"
                  />
                  <button
                    onClick={() => {
                      if (!newCouponCode) return alert("يرجى ادخال رمز الخصم");
                      setCoupons([...coupons, { code: newCouponCode.toUpperCase(), discountPercent: newCouponPercent }]);
                      setNewCouponCode("");
                    }}
                    className="w-full rounded-xl bg-stone-900 py-3 text-xs font-bold text-white shadow hover:bg-stone-800"
                  >
                    إضافة كود الخصم
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-3">
                <h2 className="text-lg font-bold border-b pb-3">🎫 {t("الكوبونات المتاحة", "Active Coupons")}</h2>
                <div className="space-y-2">
                  {coupons.map((c) => (
                    <div key={c.code} className="flex items-center justify-between rounded-xl border p-3">
                      <span className="font-mono font-bold text-amber-700 text-sm">{c.code}</span>
                      <span className="font-bold text-xs">خصم {c.discountPercent}%</span>
                      <button
                        onClick={() => setCoupons(coupons.filter((cp) => cp.code !== c.code))}
                        className="text-xs text-red-600 font-bold hover:underline"
                      >
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. تبويب التحكم بالتصميم والهوية البصرية (Theme & Visual Identity) */}
          {/* 7. تبويب إعدادات إشعارات البريد الإلكتروني (Email Alerts) */}
            {activeAdminTab === "email" && (
              <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-6">
                <h2 className="text-lg font-bold border-b pb-3">📧 {t("إعدادات إشعارات البريد الإلكتروني للطلبات", "Email Alerts Settings")}</h2>
                
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-2">
                  <p className="font-bold">💡 كيف تصلك إشعارات البريد الإلكتروني عند كل طلب جديد؟</p>
                  <p>عند تفعيل هذه الميزة وربط حسابك المجاني على <strong>EmailJS</strong>، سيصلك إشعار فوري على بريدك يحتوي على رقم الطلب، اسم الزبون، ورقم هاتف وعنوان الطلب.</p>
                </div>

                <div className="space-y-4 max-w-xl">
                  <label className="flex items-center gap-2 text-sm font-bold text-stone-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={emailConfig.enabled}
                      onChange={(e) => setEmailConfig({ ...emailConfig, enabled: e.target.checked })}
                      className="h-4 w-4 rounded accent-stone-900"
                    />
                    تفعيل إرسال إشعار بريد إلكتروني تلقائي فور تثبيت كل طلب
                  </label>

                  <div>
                    <label className="block text-xs font-bold mb-1">البريد الإلكتروني للإدارة (الذي يستقبل الإشعارات)</label>
                    <input
                      type="email"
                      value={emailConfig.adminEmail}
                      onChange={(e) => setEmailConfig({ ...emailConfig, adminEmail: e.target.value })}
                      className="w-full rounded-xl border p-2.5 text-xs"
                      placeholder="store.admin@example.com"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">Service ID</label>
                      <input
                        type="text"
                        value={emailConfig.serviceId}
                        onChange={(e) => setEmailConfig({ ...emailConfig, serviceId: e.target.value })}
                        className="w-full rounded-xl border p-2.5 text-xs font-mono"
                        placeholder="service_xxxx"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Template ID</label>
                      <input
                        type="text"
                        value={emailConfig.templateId}
                        onChange={(e) => setEmailConfig({ ...emailConfig, templateId: e.target.value })}
                        className="w-full rounded-xl border p-2.5 text-xs font-mono"
                        placeholder="template_xxxx"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Public Key</label>
                      <input
                        type="text"
                        value={emailConfig.publicKey}
                        onChange={(e) => setEmailConfig({ ...emailConfig, publicKey: e.target.value })}
                        className="w-full rounded-xl border p-2.5 text-xs font-mono"
                        placeholder="user_xxxx"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => alert(emailConfig.enabled ? "تم حفظ إعدادات إشعارات البريد بنجاح وهي مفعّلة الآن!" : "تم حفظ الإعدادات (الخدمة غير مفعّلة حالياً)")}
                    className="rounded-xl bg-stone-900 px-6 py-2.5 text-xs font-bold text-white shadow hover:bg-stone-800"
                  >
                    حفظ إعدادات البريد 💾
                  </button>
                </div>
              </div>
            )}

            {activeAdminTab === "theme" && (
            <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-6 max-w-2xl mx-auto">
              <h2 className="text-lg font-bold border-b pb-3">🎨 {t("تخصيص الهوية البصرية واسم المتجر والألوان", "Theme & Visual Identity")}</h2>
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold mb-1">اسم المتجر (بالعربي)</label>
                  <input
                    type="text"
                    value={brandNameAr}
                    onChange={(e) => setBrandNameAr(e.target.value)}
                    className="w-full rounded-xl border p-2.5 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">اسم المتجر (بالإنجليزي)</label>
                  <input
                    type="text"
                    value={brandNameEn}
                    onChange={(e) => setBrandNameEn(e.target.value)}
                    className="w-full rounded-xl border p-2.5 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">عنوان البانر الرئيسي</label>
                  <input
                    type="text"
                    value={heroTitleAr}
                    onChange={(e) => setHeroTitleAr(e.target.value)}
                    className="w-full rounded-xl border p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">رقم الواتساب للطلبات</label>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full rounded-xl border p-2.5 font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">اللون الرئيسي</label>
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="h-10 w-full rounded-xl border p-1 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">خلفية الموقع</label>
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="h-10 w-full rounded-xl border p-1 cursor-pointer"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-bold mb-1">صورة الغلاف الرئيسي (Hero Background Image)</label>
                  <input
                    type="text"
                    value={heroBgImage}
                    onChange={(e) => setHeroBgImage(e.target.value)}
                    className="w-full rounded-xl border p-2.5 font-mono text-[11px]"
                  />
                </div>
                <button
                  onClick={() => alert("تم حفظ الهوية البصرية بنجاح!")}
                  className="w-full rounded-xl bg-stone-900 py-3 text-xs font-bold text-white shadow hover:bg-stone-800"
                >
                  حفظ الهوية البصرية
                </button>
              </div>
            </div>
          )}

          {/* 6. تبويب الطلبات (Orders) */}
          {activeAdminTab === "orders" && (
            <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <h2 className="text-lg font-bold text-stone-900">📑 {t("سجل الطلبات وإدارة المبيعات", "Orders Log")} ({orders.length})</h2>
                <button
                  onClick={() => {
                    if (window.confirm(lang === "ar" ? "هل ترغب في حذف جميع الطلبات الملغاة؟" : "Delete all canceled orders?")) {
                      setOrders((prev) => prev.filter((o) => o.status !== "canceled"));
                    }
                  }}
                  className="rounded-lg bg-red-50 border border-red-200 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 transition"
                >
                  🗑️ {t("تنظيف الطلبات الملغاة", "Clear Canceled Orders")}
                </button>
              </div>

              <div className="space-y-4">
                {orders.length === 0 ? (
                  <p className="text-center py-8 text-xs text-stone-500 font-bold">{t("لا توجد طلبات مسجلة حالياً", "No orders recorded yet")}</p>
                ) : (
                  orders.map((ord) => (
                    <div key={ord.id} className="rounded-xl border p-4 space-y-3 bg-stone-50 hover:bg-white transition shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                        <div>
                          <span className="font-mono font-bold text-sm text-stone-900">{ord.id}</span>
                          <span className="mr-2 text-xs text-stone-500">• {ord.date}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-amber-700 text-sm">{ord.total.toFixed(2)} د.أ</span>
                          {/* اختيار وتعديل حالة الطلب */}
                          <select
                            value={ord.status}
                            onChange={async (e) => {
                              const newStatus = e.target.value as OrderRecord["status"];
                              setOrders((prev) =>
                                prev.map((o) => (o.id === ord.id ? { ...o, status: newStatus } : o))
                              );
                              const client = getSupabaseClient();
                              if (client) {
                                try {
                                  await client.from("orders").update({ status: newStatus }).eq("id", ord.id);
                                } catch {}
                              }
                            }}
                            className="rounded-lg border bg-white px-2 py-1 text-xs font-bold shadow-sm"
                          >
                            <option value="new">🆕 {t("جديد", "New")}</option>
                            <option value="processing">⚙️ {t("قيد المعالجة", "Processing")}</option>
                            <option value="shipped">🚚 {t("تم الشحن", "Shipped")}</option>
                            <option value="completed">✅ {t("مكتمل", "Completed")}</option>
                            <option value="canceled">❌ {t("ملغى", "Canceled")}</option>
                          </select>
                        </div>
                      </div>

                      <div className="text-xs space-y-1 text-stone-700">
                        <p>👤 <strong>العميل:</strong> {ord.customerName} (📱 {ord.customerPhone})</p>
                        <p>📍 <strong>العنوان:</strong> {ord.city} - {ord.address}</p>
                        <p>📦 <strong>العناصر المطلوبة:</strong></p>
                        <ul className="list-disc list-inside text-stone-600 mr-2">
                          {ord.items.map((i, idx) => (
                            <li key={idx}>
                              {i.product.nameAr} ({i.color.nameAr} - {i.size}) × {i.quantity} بسعر {(i.unitPrice * i.quantity).toFixed(2)} د.أ
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex justify-end pt-2 border-t gap-2">
                        <button
                          onClick={async () => {
                            if (window.confirm(lang === "ar" ? `هل أنت تأكد من حذف الطلب رقم ${ord.id}؟` : `Delete order ${ord.id}?`)) {
                              setOrders((prev) => prev.filter((o) => o.id !== ord.id));
                              const client = getSupabaseClient();
                              if (client) {
                                try {
                                  await client.from("orders").delete().eq("id", ord.id);
                                } catch {}
                              }
                            }
                          }}
                          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 transition shadow-sm"
                        >
                          🗑️ {t("حذف الطلب نهائياً", "Delete Order")}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <main className="mx-auto max-w-7xl px-4 py-8 space-y-8 flex-1">
          {/* شريط الفلترة والأقسام */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                  selectedCategory === "all" ? "bg-stone-900 text-white shadow" : "bg-white text-stone-700 border hover:bg-stone-100"
                }`}
              >
                {t("الكل", "All")}
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCategory(c.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                    selectedCategory === c.id ? "bg-stone-900 text-white shadow" : "bg-white text-stone-700 border hover:bg-stone-100"
                  }`}
                >
                  {c.nameAr}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder={t("بحث عن منتج...", "Search products...")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-full border px-4 py-2 text-xs w-full sm:w-64"
            />
          </div>

          {/* شبكة المنتجات */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((prod) => {
              const selectedColorIdx = selectedColorMap[prod.id] || 0;
              const color = prod.colors[selectedColorIdx] || prod.colors[0];
              const selectedImgIdx = selectedImageIdxMap[prod.id] || 0;
              const image = color?.images[selectedImgIdx] || color?.images[0] || "https://via.placeholder.com/400";
              const selectedSize = selectedSizeMap[prod.id] || prod.sizes[0] || "M";

              return (
                <div key={prod.id} className="group rounded-2xl border bg-white overflow-hidden shadow-sm hover:shadow-xl transition flex flex-col">
                  <div className="relative h-72 overflow-hidden bg-stone-100 cursor-pointer" onClick={() => setQuickViewProduct(prod)}>
                    <img src={image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    {prod.originalPriceJOD && prod.originalPriceJOD > prod.priceJOD && (
                      <span className="absolute top-3 right-3 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-bold text-white">
                        خصم {Math.round(((prod.originalPriceJOD - prod.priceJOD) / prod.originalPriceJOD) * 100)}%
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex flex-col justify-between flex-1 space-y-4">
                    <div>
                      <h3 className="font-serif text-base font-bold text-stone-900">{prod.nameAr}</h3>
                      <p className="mt-1 text-xs text-stone-500 line-clamp-2">{prod.descAr}</p>
                    </div>

                    {/* خيارات الألوان المتعددة */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold text-stone-600">اللون:</span>
                        {prod.colors.map((c, i) => (
                          <button
                            key={i}
                            onClick={() => {
                              setSelectedColorMap({ ...selectedColorMap, [prod.id]: i });
                              setSelectedImageIdxMap({ ...selectedImageIdxMap, [prod.id]: 0 });
                            }}
                            className={`h-4 w-4 rounded-full border transition ${selectedColorIdx === i ? "ring-2 ring-stone-900 scale-110" : ""}`}
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>

                      {/* المقاسات */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold text-stone-600">المقاس:</span>
                        {prod.sizes.map((s) => (
                          <button
                            key={s}
                            onClick={() => setSelectedSizeMap({ ...selectedSizeMap, [prod.id]: s })}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono border ${
                              selectedSize === s ? "bg-stone-900 text-white" : "bg-stone-50 text-stone-700"
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t pt-3">
                      <div>
                        <span className="text-lg font-bold text-amber-800">{prod.priceJOD} د.أ</span>
                        {prod.originalPriceJOD && (
                          <span className="mr-2 text-xs text-stone-400 line-through">{prod.originalPriceJOD} د.أ</span>
                        )}
                      </div>

                      <button
                        onClick={() => handleAddToCart(prod)}
                        className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-bold text-white shadow hover:bg-stone-800"
                      >
                        إضافة للسلة 🛒
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      )}

      {/* ------------------------------------------ */}
      {/* درج سلة المشتريات (Cart Drawer) */}
      {/* ------------------------------------------ */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white p-6 shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b pb-4">
                <h2 className="text-lg font-bold font-serif">🛒 سلة المشتريات ({cart.length})</h2>
                <button onClick={() => setIsCartOpen(false)} className="text-stone-400 hover:text-black">❌</button>
              </div>

              <div className="mt-4 space-y-4 max-h-[60vh] overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center justify-between border-b pb-3">
                    <div className="flex items-center gap-3">
                      <img src={item.color.images[0]} alt="" className="h-12 w-12 rounded-lg object-cover" />
                      <div>
                        <h4 className="font-bold text-xs">{item.product.nameAr}</h4>
                        <p className="text-[10px] text-stone-500 font-mono">
                          اللون: {item.color.nameAr} | المقاس: {item.size}
                        </p>
                        <span className="text-xs font-bold text-amber-700">{item.unitPrice} د.أ × {item.quantity}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setCart(cart.filter((c) => c.id !== item.id))}
                      className="text-xs text-red-600 font-bold"
                    >
                      حذف
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-4 space-y-3">
              <div className="flex justify-between font-bold text-sm">
                <span>المجموع الكلي:</span>
                <span className="text-amber-800 font-mono">
                  {cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2)} د.أ
                </span>
              </div>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setIsCheckoutModalOpen(true);
                }}
                className="w-full rounded-xl bg-stone-900 py-3 text-xs font-bold text-white shadow hover:bg-stone-800"
              >
                تأكيد وتثبيت الطلب الآن 🛍️
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------ */}
      {/* نافذة إتمام وتثبيت الطلب الشراء (Checkout Modal) */}
      {/* ------------------------------------------ */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold font-serif">🛍️ {t("تثبيت طلب الشراء", "Checkout")}</h2>
              <button onClick={() => setIsCheckoutModalOpen(false)} className="text-stone-400 hover:text-black">❌</button>
            </div>

            {/* تنبيه كود الخصم 10% التلقائي عند وصول 40 دينار */}
            {autoDiscountInfo.isAutoDiscountEligible && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-bold text-amber-900 flex items-center gap-2">
                🎉 تم تطبيق الخصم التلقائي بنجاح على الطلب!
              </div>
            )}

            <form onSubmit={handleSubmitCheckout} className="space-y-4">
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold mb-1">الاسم الكامل*</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: سارة محمد"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-xl border p-2.5 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">رقم الهاتف التواصل*</label>
                  <input
                    type="tel"
                    required
                    placeholder="079XXXXXXX"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full rounded-xl border p-2.5 font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">المحافظة*</label>
                    <select
                      value={customerCity}
                      onChange={(e) => setCustomerCity(e.target.value)}
                      className="w-full rounded-xl border p-2.5 font-bold"
                    >
                      {CITIES_JORDAN.map((c) => (
                        <option key={c.nameEn} value={c.nameAr}>
                          {c.nameAr} (التوصيل: 2.0 د.أ)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold mb-1">العنوان التفصيلي*</label>
                    <input
                      type="text"
                      required
                      placeholder="الشارع، البناية..."
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="w-full rounded-xl border p-2.5"
                    />
                  </div>
                </div>
              </div>

              {/* ملخص الحساب والحساب المالي النهائي */}
              <div className="rounded-xl bg-stone-50 p-4 border text-xs space-y-2">
                <div className="flex justify-between">
                  <span>المجموع الفرعي:</span>
                  <span className="font-bold">{autoDiscountInfo.currentSubtotal.toFixed(2)} د.أ</span>
                </div>
                <div className="flex justify-between text-amber-700">
                  <span>الخصم ({autoDiscountInfo.effectivePercent}%):</span>
                  <span className="font-bold">
                    - {((autoDiscountInfo.currentSubtotal * autoDiscountInfo.effectivePercent) / 100).toFixed(2)} د.أ
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>سعر التوصيل (جميع المحافظات):</span>
                  <span className="font-bold">2.00 د.أ</span>
                </div>
                <div className="flex justify-between border-t pt-2 text-sm font-bold text-stone-900">
                  <span>الإجمالي المترتب للدفع:</span>
                  <span className="text-amber-800 font-mono">
                    {(
                      Math.max(
                        0,
                        autoDiscountInfo.currentSubtotal -
                          (autoDiscountInfo.currentSubtotal * autoDiscountInfo.effectivePercent) / 100
                      ) + 2.0
                    ).toFixed(2)}{" "}
                    د.أ
                  </span>
                </div>
              </div>

              {/* زر التثبيت النهائي للطلب */}
              <button
                type="submit"
                disabled={isSubmittingCheckout}
                className="w-full rounded-xl bg-stone-900 py-3.5 text-xs font-bold text-white shadow-lg hover:bg-stone-800 transition disabled:opacity-50"
              >
                {isSubmittingCheckout ? "جاري تثبيت الطلب..." : "تأكيد الطلب نهائياً 🛍️"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ------------------------------------------ */}
      {/* إشعار تأكيد الطلب بنجاح (Order Confirmation Modal) */}
      {/* ------------------------------------------ */}
      {orderConfirmed && lastOrderRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl">
              ✅
            </div>
            <h2 className="font-serif text-xl font-bold text-stone-900">تم تثبيت طلبك بنجاح!</h2>
            <p className="text-xs text-stone-600">
              شكراً لطلبك من {brandNameAr}. رقم طلبك هو <span className="font-bold font-mono text-amber-700">{lastOrderRecord.id}</span>
            </p>

            <div className="rounded-xl bg-stone-50 p-3 text-xs text-right space-y-1 border">
              <div><strong>الزبون:</strong> {lastOrderRecord.customerName}</div>
              <div><strong>الهاتف:</strong> {lastOrderRecord.customerPhone}</div>
              <div><strong>العنوان:</strong> {lastOrderRecord.city} - {lastOrderRecord.address}</div>
              <div className="font-bold text-amber-800">إجمالي المبلغ: {lastOrderRecord.total.toFixed(2)} د.أ</div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  const itemsText = lastOrderRecord.items
                    .map((i) => `- ${i.product.nameAr} (${i.color.nameAr} - ${i.size}) x${i.quantity}`)
                    .join("\n");
                  const msg = encodeURIComponent(
                    `مرحباً ${brandNameAr}، قمت بتثبيت الطلب رقم ${lastOrderRecord.id}:

${itemsText}

الإجمالي: ${lastOrderRecord.total.toFixed(
                      2
                    )} د.أ`
                  );
                  window.open(`https://wa.me/${whatsapp}?text=${msg}`, "_blank");
                }}
                className="flex-1 rounded-xl bg-green-600 py-3 text-xs font-bold text-white shadow hover:bg-green-700"
              >
                ارسال عبر واتساب 💬
              </button>
              <button
                onClick={() => setOrderConfirmed(false)}
                className="rounded-xl border px-4 py-3 text-xs font-bold text-stone-600 hover:bg-stone-100"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}