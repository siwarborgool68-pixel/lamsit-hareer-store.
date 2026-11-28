
"use client";

import React, { useEffect, useState, FormEvent, useMemo } from "react";

// ==========================================
// 1. تعريف الأنواع والبيانات (Types & Models)
// ==========================================

export type ColorVariant = {
  id: number;
  nameAr: string;
  nameEn: string;
  hex: string;
  images: string[];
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
  stock: number;
  views: number;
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

export type OrderRecord = {
  id: string;
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  productName: string;
  code: string;
  color: string;
  size: string;
  qty: number;
  unitPriceJOD: number;
  discountPercent: number;
  totalJOD: number;
  paymentMethod: string;
  date: string;
  status: "new" | "completed" | "canceled";
};

export type CloudConfig = {
  apiKey: string;
  projectId: string;
  databaseURL: string;
  enabled: boolean;
};

// ==========================================
// 2. البيانات الأساسية المبدئية
// ==========================================

const INITIAL_CATEGORIES: Category[] = [
  { id: "women", nameAr: "الأزياء النسائية", nameEn: "Womenswear" },
  { id: "men", nameAr: "الأزياء الرجالية", nameEn: "Menswear" },
  { id: "kids", nameAr: "أزياء الأطفال", nameEn: "Kidswear" },
  { id: "home", nameAr: "ملابس الراحة والنوم", nameEn: "Loungewear" },
];

const INITIAL_COUPONS: Coupon[] = [
  { code: "MAISON10", discountPercent: 10 },
  { code: "ROYAL20", discountPercent: 20 },
];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 1,
    nameAr: "طقم منزلي فاخر من القطن الصافي",
    nameEn: "Luxury Pure Cotton Loungewear Set",
    descAr: "مصنوع بحرفية عالية من أنقى ألياف القطن الطبيعي 100%، يمنحك إحساساً ملموساً بالفخامة والنعومة الاستثنائية مع قصّة انسيابية معالجة ضد الانكماش تدوم طويلاً.",
    descEn: "Crafted with master tailoring from 100% natural combed cotton fibers. Delivers unmatched softness.",
    code: "MSN-8801",
    category: "women",
    sizes: ["S", "M", "L", "XL"],
    priceJOD: 24.5,
    stock: 4, // تنبيه كمية محدوة
    views: 142,
    colors: [
      { id: 101, nameAr: "وردي مخملي", nameEn: "Velvet Rose", hex: "#d8b4bc", images: [] },
      { id: 102, nameAr: "أزرق ثلجي", nameEn: "Frost Blue", hex: "#a4b8c4", images: [] },
    ],
  },
  {
    id: 2,
    nameAr: "قميص كاجوال كلاسيك بياقة ايطالية",
    nameEn: "Classic Italian Collar Shirt",
    descAr: "تصميم عصري متوازن يجمع بين أناقة الإطلالة اليومية وراحة الارتداء، مصنوع من نسيج ناعم بملمس حريري ومقاوم للتجعد.",
    descEn: "A balanced contemporary silhouette featuring a sharp Italian collar.",
    code: "MSN-9904",
    category: "men",
    sizes: ["M", "L", "XL", "XXL"],
    priceJOD: 19.0,
    stock: 12,
    views: 98,
    colors: [
      { id: 201, nameAr: "كحلي داكن", nameEn: "Midnight Navy", hex: "#1c2833", images: [] },
      { id: 202, nameAr: "رمادي حجري", nameEn: "Stone Grey", hex: "#8a8d91", images: [] },
    ],
  },
];

const emptyColor = (): ColorVariant => ({
  id: Date.now() + Math.random(),
  nameAr: "",
  nameEn: "",
  hex: "#a88b68",
  images: [],
});

const emptyProductForm = (): Omit<Product, "id" | "views"> => ({
  nameAr: "",
  nameEn: "",
  descAr: "",
  descEn: "",
  code: "",
  category: "women",
  sizes: ["S", "M", "L", "XL"],
  colors: [emptyColor()],
  priceJOD: 20,
  stock: 10,
});

// ==========================================
// 3. المكون الرئيسي (Main Store Component)
// ==========================================

export default function LuxuryRetailStore() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const isAr = lang === "ar";
  const [adminMode, setAdminMode] = useState(false);
  const [activeAdminTab, setActiveAdminTab] = useState<
    "orders" | "products" | "categories" | "coupons" | "theme" | "cloud"
  >("orders");
  const [loaded, setLoaded] = useState(false);

  // 1. تحكم التصميم، الخطوط، الخلفيات، والبراند
  const [brandNameAr, setBrandNameAr] = useState("ميزون للأزياء");
  const [brandNameEn, setBrandNameEn] = useState("MAISON FASHION");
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

  // 2. إعدادات الربط السحابي (Firebase / Supabase)
  const [cloudConfig, setCloudConfig] = useState<CloudConfig>({
    apiKey: "",
    projectId: "",
    databaseURL: "",
    enabled: false,
  });

  // 3. الحالات والعدادات والتنبيهات
  const [visitorCount, setVisitorCount] = useState(1420);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [flaggedPhones, setFlaggedPhones] = useState<string[]>(["0791112233"]); // قائمة أرقام الإلغاء
  const [newOrderNotification, setNewOrderNotification] = useState<string | null>(null);

  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [selectedColorMap, setSelectedColorMap] = useState<Record<number, number>>({});
  const [selectedSizeMap, setSelectedSizeMap] = useState<Record<number, string>>({});
  const [selectedQtyMap, setSelectedQtyMap] = useState<Record<number, number>>({});
  const [carouselIndexMap, setCarouselIndexMap] = useState<Record<string, number>>({});

  // 4. نافذة تثبيت الطلب والفاتورة
  const [checkoutProduct, setCheckoutProduct] = useState<Product | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerCity, setCustomerCity] = useState("عمان");
  const [customerAddress, setCustomerAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "cliq" | "zain" | "card">("cod");
  const [appliedCouponCode, setAppliedCouponCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [lastOrderRecord, setLastOrderRecord] = useState<OrderRecord | null>(null);

  // 5. نماذج الإدارة
  const [form, setForm] = useState(emptyProductForm());
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newCatAr, setNewCatAr] = useState("");
  const [newCatEn, setNewCatEn] = useState("");
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponPercent, setNewCouponPercent] = useState(10);

  const t = (arText: string, enText: string) => (isAr ? arText : enText);

  // ------------------------------------------
  // تشغيل تنبيه صوتي فوري عند وصول طلب
  // ------------------------------------------
  const playNotificationSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch {
      console.log("Audio play blocked by browser policy");
    }
  };

  // ------------------------------------------
  // التحميل والحفظ التلقائي في LocalStorage
  // ------------------------------------------
  useEffect(() => {
    try {
      const savedProducts = localStorage.getItem("luxury_store_products_v9");
      const savedOrders = localStorage.getItem("luxury_store_orders_v9");
      const savedFlagged = localStorage.getItem("luxury_store_flagged_v9");
      const savedVisitors = localStorage.getItem("luxury_store_visitors_v9");
      const savedCategories = localStorage.getItem("luxury_store_cats_v9");
      const savedCoupons = localStorage.getItem("luxury_store_coupons_v9");
      const savedBrandAr = localStorage.getItem("luxury_store_brand_ar");
      const savedPhone = localStorage.getItem("luxury_store_whatsapp");
      const savedFont = localStorage.getItem("luxury_store_font");
      const savedBg = localStorage.getItem("luxury_store_bg");
      const savedHeroBg = localStorage.getItem("luxury_store_hero_bg");
      const savedCloud = localStorage.getItem("luxury_store_cloud");

      if (savedProducts) setProducts(JSON.parse(savedProducts));
      if (savedOrders) setOrders(JSON.parse(savedOrders));
      if (savedFlagged) setFlaggedPhones(JSON.parse(savedFlagged));
      if (savedCategories) setCategories(JSON.parse(savedCategories));
      if (savedCoupons) setCoupons(JSON.parse(savedCoupons));
      if (savedBrandAr) setBrandNameAr(savedBrandAr);
      if (savedPhone) setWhatsapp(savedPhone);
      if (savedFont) setFontFamily(savedFont);
      if (savedBg) setBgColor(savedBg);
      if (savedHeroBg) setHeroBgImage(savedHeroBg);
      if (savedCloud) setCloudConfig(JSON.parse(savedCloud));

      const count = savedVisitors ? parseInt(savedVisitors) + 1 : 1421;
      setVisitorCount(count);
      localStorage.setItem("luxury_store_visitors_v9", count.toString());
    } catch {
      console.log("Storage load error");
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("luxury_store_products_v9", JSON.stringify(products));
      localStorage.setItem("luxury_store_orders_v9", JSON.stringify(orders));
      localStorage.setItem("luxury_store_flagged_v9", JSON.stringify(flaggedPhones));
      localStorage.setItem("luxury_store_cats_v9", JSON.stringify(categories));
      localStorage.setItem("luxury_store_coupons_v9", JSON.stringify(coupons));
      localStorage.setItem("luxury_store_brand_ar", brandNameAr);
      localStorage.setItem("luxury_store_whatsapp", whatsapp);
      localStorage.setItem("luxury_store_font", fontFamily);
      localStorage.setItem("luxury_store_bg", bgColor);
      localStorage.setItem("luxury_store_hero_bg", heroBgImage);
      localStorage.setItem("luxury_store_cloud", JSON.stringify(cloudConfig));
    }
  }, [products, orders, flaggedPhones, categories, coupons, brandNameAr, whatsapp, fontFamily, bgColor, heroBgImage, cloudConfig, loaded]);

  // ------------------------------------------
  // تحليل سوابق الزبون (VIP / ملغي)
  // ------------------------------------------
  const customerStats = useMemo(() => {
    if (!customerPhone.trim()) return { isVIP: false, isFlagged: false, orderCount: 0 };
    const cleanPhone = customerPhone.replace(/\D/g, "");
    const matchingOrders = orders.filter((o) => o.customerPhone.replace(/\D/g, "") === cleanPhone);
    const isFlagged = flaggedPhones.some((p) => p.replace(/\D/g, "") === cleanPhone);
    return {
      orderCount: matchingOrders.length,
      isVIP: matchingOrders.length >= 1,
      isFlagged: isFlagged,
    };
  }, [customerPhone, orders, flaggedPhones]);

  // ------------------------------------------
  // طباعة الفاتورة الفورية المنسقة (Print PDF)
  // ------------------------------------------
  const handlePrintInvoice = (orderRecord: OrderRecord) => {
    const printWindow = window.open("", "_blank", "width=800,height=900");
    if (!printWindow) return;

    const invoiceHTML = `
      <!DOCTYPE html>
      <html dir="${isAr ? "rtl" : "ltr"}" lang="${lang}">
      <head>
        <meta charset="utf-8">
        <title>فاتورة شراء - ${orderRecord.id}</title>
        <style>
          body { font-family: system-ui, sans-serif; padding: 40px; color: #1c1917; background: #fff; }
          .header { text-align: center; border-bottom: 2px solid #1c1917; padding-bottom: 20px; margin-bottom: 30px; }
          .title { font-size: 26px; font-weight: bold; margin: 0; }
          .subtitle { font-size: 13px; color: #78716c; margin-top: 5px; }
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; font-size: 13px; }
          .info-box { background: #faf8f5; border: 1px solid #e7e2db; padding: 15px; border-radius: 8px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 13px; }
          th, td { border: 1px solid #e7e2db; padding: 12px; text-align: ${isAr ? "right" : "left"}; }
          th { background: #1c1917; color: #fff; }
          .totals { font-size: 14px; text-align: ${isAr ? "left" : "right"}; line-height: 1.8; }
          .total-amount { font-size: 18px; font-weight: bold; color: #1c1917; border-top: 2px solid #1c1917; padding-top: 5px; }
          .footer { text-align: center; font-size: 11px; color: #a8a29e; margin-top: 50px; border-top: 1px solid #e7e2db; padding-top: 15px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">${brandNameAr}</div>
          <div class="subtitle">فاتورة شراء رسمية - Official Purchase Invoice</div>
        </div>

        <div class="info-grid">
          <div class="info-box">
            <strong>تفاصيل الطلب:</strong><br>
            • رقم الفاتورة: <code>${orderRecord.id}</code><br>
            • التاريخ: ${orderRecord.date}<br>
            • طريقة الدفع: ${orderRecord.paymentMethod.toUpperCase()}
          </div>
          <div class="info-box">
            <strong>معلومات الزبون:</strong><br>
            • الاسم: ${orderRecord.customerName}<br>
            • الهاتف: ${orderRecord.customerPhone}<br>
            • العنوان: ${orderRecord.city} - ${orderRecord.address}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>الموديل</th>
              <th>رمز SKU</th>
              <th>اللون</th>
              <th>المقاس</th>
              <th>الكمية</th>
              <th>سعر القطعة</th>
              <th>الإجمالي</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${orderRecord.productName}</td>
              <td>${orderRecord.code}</td>
              <td>${orderRecord.color}</td>
              <td>${orderRecord.size}</td>
              <td>${orderRecord.qty}</td>
              <td>${orderRecord.unitPriceJOD.toFixed(2)} د.أ</td>
              <td>${(orderRecord.unitPriceJOD * orderRecord.qty).toFixed(2)} د.أ</td>
            </tr>
          </tbody>
        </table>

        <div class="totals">
          ${orderRecord.discountPercent > 0 ? `<div>الخصم المطبق: ${orderRecord.discountPercent}%</div>` : ""}
          <div class="total-amount">المبلغ الإجمالي المستحق: ${orderRecord.totalJOD.toFixed(2)} د.أ</div>
        </div>

        <div class="footer">
          شكراً لتسوقك معنا! نتمنى لك تجربة فريدة مع منتجاتنا.<br>
          © ${new Date().getFullYear()} ${brandNameAr}. جميع الحقوق محفوظة.
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  };

  // ------------------------------------------
  // إدارة الأقسام والأكواد والأرقام الملغاة
  // ------------------------------------------
  const handleAddCategory = () => {
    if (!newCatAr.trim()) return;
    setCategories([...categories, { id: "cat_" + Date.now(), nameAr: newCatAr, nameEn: newCatEn || newCatAr }]);
    setNewCatAr("");
    setNewCatEn("");
  };

  const handleRemoveCategory = (id: string) => {
    if (categories.length <= 1) return;
    setCategories(categories.filter((c) => c.id !== id));
  };

  const handleAddCoupon = () => {
    if (!newCouponCode.trim()) return;
    setCoupons([...coupons, { code: newCouponCode.toUpperCase(), discountPercent: newCouponPercent }]);
    setNewCouponCode("");
  };

  const handleRemoveCoupon = (code: string) => {
    setCoupons(coupons.filter((c) => c.code !== code));
  };

  const handleToggleFlagPhone = (phone: string) => {
    if (flaggedPhones.includes(phone)) {
      setFlaggedPhones(flaggedPhones.filter((p) => p !== phone));
    } else {
      setFlaggedPhones([...flaggedPhones, phone]);
    }
  };

  // ------------------------------------------
  // إدارة الموديلات والألوان والصور
  // ------------------------------------------
  const updateFormField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddColor = () => {
    setForm((prev) => ({ ...prev, colors: [...prev.colors, emptyColor()] }));
  };

  const handleUpdateColor = (colorId: number, field: keyof ColorVariant, val: string | number | string[]) => {
    setForm((prev) => ({
      ...prev,
      colors: prev.colors.map((c) => (c.id === colorId ? { ...c, [field]: val } : c)),
    }));
  };

  const handleRemoveColor = (colorId: number) => {
    if (form.colors.length <= 1) return;
    setForm((prev) => ({ ...prev, colors: prev.colors.filter((c) => c.id !== colorId) }));
  };

  const handleImageUpload = (colorId: number, files: FileList | null) => {
    if (!files) return;
    const selectedFiles = Array.from(files);

    Promise.all(
      selectedFiles.map(
        (file) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          })
      )
    ).then((base64Images) => {
      setForm((prev) => ({
        ...prev,
        colors: prev.colors.map((c) =>
          c.id === colorId ? { ...c, images: [...c.images, ...base64Images] } : c
        ),
      }));
    });
  };

  const handleSaveProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!form.nameAr.trim() || !form.code.trim()) return;

    const newProduct: Product = {
      ...form,
      id: editingId ?? Date.now(),
      views: editingId ? products.find((p) => p.id === editingId)?.views || 0 : 0,
    };

    if (editingId !== null) {
      setProducts((prev) => prev.map((p) => (p.id === editingId ? newProduct : p)));
    } else {
      setProducts((prev) => [...prev, newProduct]);
    }

    setForm(emptyProductForm());
    setEditingId(null);
    alert(t("تم حفظ الموديل وتحديث المخزون بنجاح", "Product saved successfully"));
  };

  const handleEditProduct = (prod: Product) => {
    const { id, views, ...data } = prod;
    setForm(JSON.parse(JSON.stringify(data)));
    setEditingId(id);
    setActiveAdminTab("products");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteProduct = (id: number) => {
    if (!confirm(t("هل أنت تأكد من حذف هذا الموديل؟", "Delete product?"))) return;
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  // ------------------------------------------
  // تثبيت الطلب والتنبيه المباشر
  // ------------------------------------------
  const handleApplyCoupon = () => {
    const found = coupons.find((c) => c.code.toUpperCase() === appliedCouponCode.trim().toUpperCase());
    if (found) {
      setDiscountPercent(found.discountPercent);
      alert(t(`تم تطبيق خصم ${found.discountPercent}% بنجاح!`, `Applied ${found.discountPercent}% discount!`));
    } else {
      alert(t("كود الخصم غير صحيح أو منتهي", "Invalid promo code"));
      setDiscountPercent(0);
    }
  };

  const handleFinalizeOrder = (sendWhatsApp: boolean) => {
    if (!checkoutProduct || !customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      alert(t("يرجى إكمال الاسم والهاتف والعنوان", "Please fill required customer fields"));
      return;
    }

    const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);
    const activeColorIdx = selectedColorMap[checkoutProduct.id] ?? 0;
    const activeColor = checkoutProduct.colors[activeColorIdx] || checkoutProduct.colors;
    const selectedSize = selectedSizeMap[checkoutProduct.id] || checkoutProduct.sizes || "M";
    const qty = selectedQtyMap[checkoutProduct.id] ?? 1;

    const originalSubtotal = checkoutProduct.priceJOD * qty;
    const discountAmount = (originalSubtotal * discountPercent) / 100;
    const finalTotal = originalSubtotal - discountAmount;

    const newOrderRecord: OrderRecord = {
      id: orderId,
      customerName,
      customerPhone,
      city: customerCity,
      address: customerAddress,
      productName: isAr ? checkoutProduct.nameAr : checkoutProduct.nameEn,
      code: checkoutProduct.code,
      color: isAr ? activeColor.nameAr : activeColor.nameEn,
      size: selectedSize,
      qty,
      unitPriceJOD: checkoutProduct.priceJOD,
      discountPercent,
      totalJOD: finalTotal,
      paymentMethod,
      date: new Date().toLocaleTimeString(isAr ? "ar-JO" : "en-US", { hour: "2-digit", minute: "2-digit" }),
      status: "new",
    };

    setOrders((prev) => [newOrderRecord, ...prev]);
    setLastOrderRecord(newOrderRecord);

    // الخصم التلقائي من كمية المخزون
    setProducts((prev) =>
      prev.map((p) => (p.id === checkoutProduct.id ? { ...p, stock: Math.max(0, p.stock - qty) } : p))
    );

    playNotificationSound();
    setNewOrderNotification(`طلب جديد برقم ${orderId} بقيمة ${finalTotal.toFixed(2)} د.أ`);
    setTimeout(() => setNewOrderNotification(null), 8000);

    if (sendWhatsApp) {
      const messageLines = [
        `🛍️ *${isAr ? "طلب شراء جديد - " + brandNameAr : "New Order - " + brandNameEn}*`,
        `🔖 *${isAr ? "رقم الطلب" : "Order ID"}:* ${orderId}`,
        `==============================`,
        `👤 *${isAr ? "اسم الزبون" : "Customer"}:* ${customerName}`,
        `📞 *${isAr ? "رقم الهاتف" : "Phone"}:* ${customerPhone}`,
        `📍 *${isAr ? "المدينة والعنوان" : "City & Address"}:* ${customerCity} - ${customerAddress}`,
        `==============================`,
        `• *${isAr ? "الموديل" : "Model"}:* ${isAr ? checkoutProduct.nameAr : checkoutProduct.nameEn}`,
        `• *SKU:* ${checkoutProduct.code}`,
        `• *${isAr ? "اللون" : "Color"}:* ${isAr ? activeColor.nameAr : activeColor.nameEn}`,
        `• *${isAr ? "المقاس" : "Size"}:* ${selectedSize}`,
        `• *${isAr ? "الكمية" : "Quantity"}:* ${qty} ${isAr ? "قطعة" : "Pcs"}`,
        `💰 *${isAr ? "الإجمالي النهائي" : "Final Total"}:* ${finalTotal.toFixed(2)} د.أ`,
      ];
      const cleanPhone = whatsapp.replace(/\D/g, "");
      window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageLines.join("\n"))}`, "_blank");
    }

    setOrderConfirmed(true);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const name = isAr ? p.nameAr : p.nameEn;
      const matchesSearch =
        name.toLowerCase().includes(search.toLowerCase()) ||
        p.code.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory, isAr]);

  return (
    <main dir={isAr ? "rtl" : "ltr"} className={`min-h-screen text-[#1c1917] ${fontFamily}`} style={{ backgroundColor: bgColor }}>
      {/* لافتة تنبيه صوتي وبصري فوري عند تثبيت الطلب */}
      {newOrderNotification && (
        <div className="fixed top-4 left-1/2 z-50 -translate-x-1/2 flex items-center gap-3 rounded-full bg-emerald-600 px-6 py-3 text-white shadow-2xl animate-bounce text-xs font-bold">
          <span>🔔 {newOrderNotification}</span>
        </div>
      )}

      {/* الهيدر العلوي وشعار الأمان */}
      <header className="sticky top-0 z-40 border-b border-[#e7e2db] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="font-serif text-2xl font-light tracking-widest uppercase text-[#1c1917]">
              {isAr ? brandNameAr : brandNameEn}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] text-emerald-700 font-mono">
              🔒 SSL SECURE
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] text-stone-600 font-mono">
              👁️ {visitorCount} {t("زائر", "Visitors")}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setLang(isAr ? "en" : "ar")}
              className="text-xs uppercase font-medium text-[#78716c] hover:text-[#1c1917]"
            >
              {isAr ? "English" : "العربية"}
            </button>

            <button
              onClick={() => setAdminMode(!adminMode)}
              className="rounded-full border border-[#1c1917] px-4 py-1.5 text-xs uppercase font-medium transition hover:bg-[#1c1917] hover:text-white"
            >
              {adminMode ? t("عرض المتجر", "View Store") : t("لوحة الإدارة المطلقة ⚙️", "Admin Panel")}
            </button>
          </div>
        </div>
      </header>

      {/* البانر الرئيسي الفاخر */}
      {!adminMode && (
        <section className="relative flex h-[340px] md:h-[400px] items-center justify-center overflow-hidden bg-stone-900 text-white text-center">
          <img
            src={heroBgImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-50 transition duration-700 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          <div className="relative z-10 mx-auto max-w-3xl px-6">
            <h1 className="font-serif text-3xl font-light md:text-5xl tracking-tight leading-tight">
              {isAr ? heroTitleAr : heroTitleEn}
            </h1>
            <p className="mt-3 text-xs md:text-sm text-stone-200 max-w-xl mx-auto font-light">
              {isAr ? taglineAr : taglineEn}
            </p>
          </div>
        </section>
      )}

      {/* ========================================== */}
      {/* لوحة التحكم والإدارة المطلقة (Admin Tabs) */}
      {/* ========================================== */}
      {adminMode ? (
        <section className="mx-auto max-w-5xl px-8 py-10 space-y-8">
          {/* تبويبات الإدارة الشاملة */}
          <div className="flex flex-wrap gap-2 border-b pb-4 text-xs font-bold">
            <button
              onClick={() => setActiveAdminTab("orders")}
              className={`rounded-xl px-4 py-2 transition ${activeAdminTab === "orders" ? "bg-[#1c1917] text-white" : "bg-white text-stone-700 border"}`}
            >
              📋 {t("سجل الطلبيات والطباعة", "Orders & Invoices")} ({orders.length})
            </button>

            <button
              onClick={() => setActiveAdminTab("products")}
              className={`rounded-xl px-4 py-2 transition ${activeAdminTab === "products" ? "bg-[#1c1917] text-white" : "bg-white text-stone-700 border"}`}
            >
              🛍️ {t("إدارة الموديلات والمخزون", "Products & Stock")}
            </button>

            <button
              onClick={() => setActiveAdminTab("categories")}
              className={`rounded-xl px-4 py-2 transition ${activeAdminTab === "categories" ? "bg-[#1c1917] text-white" : "bg-white text-stone-700 border"}`}
            >
              📂 {t("الأقسام", "Categories")}
            </button>

            <button
              onClick={() => setActiveAdminTab("coupons")}
              className={`rounded-xl px-4 py-2 transition ${activeAdminTab === "coupons" ? "bg-[#1c1917] text-white" : "bg-white text-stone-700 border"}`}
            >
              🎟️ {t("أكواد الخصم", "Coupons")}
            </button>

            <button
              onClick={() => setActiveAdminTab("theme")}
              className={`rounded-xl px-4 py-2 transition ${activeAdminTab === "theme" ? "bg-[#1c1917] text-white" : "bg-white text-stone-700 border"}`}
            >
              🎨 {t("التصميم والألوان والخطوط", "Theme & Fonts")}
            </button>

            <button
              onClick={() => setActiveAdminTab("cloud")}
              className={`rounded-xl px-4 py-2 transition ${activeAdminTab === "cloud" ? "bg-[#1c1917] text-white" : "bg-white text-stone-700 border"}`}
            >
              ☁️ {t("الربط السحابي (Firebase)", "Cloud Sync")}
            </button>
          </div>

          {/* 1. سجل الطلبات التفاعلي والتميز التلقائي */}
          {activeAdminTab === "orders" && (
            <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
              <h2 className="font-serif text-lg border-b pb-3 text-[#1c1917] flex justify-between items-center">
                <span>📋 {t("سجل الطلبات الواردة والتمييز التلقائي", "Incoming Orders Feed")}</span>
              </h2>

              {orders.length === 0 ? (
                <p className="text-xs text-stone-400 py-4 text-center">
                  {t("لا توجد طلبيات مسجلة حتى الآن", "No orders recorded yet")}
                </p>
              ) : (
                <div className="divide-y max-h-96 overflow-y-auto">
                  {orders.map((ord) => {
                    const isFlagged = flaggedPhones.includes(ord.customerPhone);
                    return (
                      <div key={ord.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#1c1917]">{ord.customerName}</span>
                            <span className="font-mono text-stone-500">({ord.customerPhone})</span>

                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              👑 زبون مميز
                            </span>

                            {isFlagged && (
                              <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                                ⚠️ ألغى سابقاً
                              </span>
                            )}
                          </div>
                          <p className="text-stone-500 text-[11px] mt-0.5">
                            {ord.productName} ({ord.color} / {ord.size}) × {ord.qty} قطعة · {ord.city}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#1c1917]">{ord.totalJOD.toFixed(2)} د.أ</span>
                          <button
                            onClick={() => handlePrintInvoice(ord)}
                            className="rounded-lg bg-stone-900 px-3 py-1 text-xs text-white font-semibold"
                          >
                            🖨️ {t("طباعة", "Print")}
                          </button>
                          <button
                            onClick={() => handleToggleFlagPhone(ord.customerPhone)}
                            className={`rounded-lg px-2.5 py-1 text-[10px] font-bold border ${
                              isFlagged ? "bg-stone-100 text-stone-700" : "bg-red-50 text-red-600 border-red-200"
                            }`}
                          >
                            {isFlagged ? t("إلغاء التنبيه", "Unflag") : t("علامة إلغاء ⚠️", "Flag")}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 2. إضافة وتعديل الموديلات والمخزون والصور */}
          {activeAdminTab === "products" && (
            <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-6">
              <h2 className="font-serif text-lg border-b pb-3 text-[#1c1917]">
                🛍️ {editingId ? t("تعديل الموديل", "Edit Model") : t("إضافة موديل جديد", "Add Model")}
              </h2>
              <form onSubmit={handleSaveProduct} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    placeholder={t("اسم الموديل بالعربي", "Arabic Title")}
                    value={form.nameAr}
                    onChange={(e) => updateFormField("nameAr", e.target.value)}
                    className="rounded-xl border p-3 text-xs"
                  />
                  <input
                    placeholder="English Title"
                    value={form.nameEn}
                    onChange={(e) => updateFormField("nameEn", e.target.value)}
                    className="rounded-xl border p-3 text-xs"
                  />
                  <input
                    placeholder="SKU Code"
                    value={form.code}
                    onChange={(e) => updateFormField("code", e.target.value)}
                    className="rounded-xl border p-3 text-xs font-mono"
                  />
                  <select
                    value={form.category}
                    onChange={(e) => updateFormField("category", e.target.value)}
                    className="rounded-xl border bg-white p-3 text-xs"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {isAr ? c.nameAr : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs text-[#78716c] mb-1">{t("السعر بالدينار (د.أ)", "Price (JOD)")}</label>
                    <input
                      type="number"
                      step="0.5"
                      value={form.priceJOD}
                      onChange={(e) => updateFormField("priceJOD", parseFloat(e.target.value) || 0)}
                      className="w-full rounded-xl border p-2.5 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#78716c] mb-1">{t("الكمية بالمخزون", "Stock Qty")}</label>
                    <input
                      type="number"
                      value={form.stock}
                      onChange={(e) => updateFormField("stock", parseInt(e.target.value) || 0)}
                      className="w-full rounded-xl border p-2.5 text-xs font-bold text-emerald-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#78716c] mb-1">{t("المقاسات (بينها فاصلة)", "Sizes")}</label>
                    <input
                      value={form.sizes.join(", ")}
                      onChange={(e) =>
                        updateFormField("sizes", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))
                      }
                      className="w-full rounded-xl border p-2.5 text-xs"
                    />
                  </div>
                </div>

                {/* ألوان الموديل وصوره */}
                <div className="border-t pt-4 space-y-3">
                  <h4 className="text-xs font-bold">{t("الألوان والصور المرفقة:", "Color Variants:")}</h4>
                  {form.colors.map((color) => (
                    <div key={color.id} className="rounded-xl border bg-stone-50 p-3 space-y-2">
                      <div className="grid gap-2 sm:grid-cols-3">
                        <input
                          placeholder={t("اسم اللون بالعربي", "Arabic Color")}
                          value={color.nameAr}
                          onChange={(e) => handleUpdateColor(color.id, "nameAr", e.target.value)}
                          className="rounded-lg border p-2 text-xs bg-white"
                        />
                        <input
                          placeholder="English Color"
                          value={color.nameEn}
                          onChange={(e) => handleUpdateColor(color.id, "nameEn", e.target.value)}
                          className="rounded-lg border p-2 text-xs bg-white"
                        />
                        <input
                          type="color"
                          value={color.hex}
                          onChange={(e) => handleUpdateColor(color.id, "hex", e.target.value)}
                          className="h-8 w-full rounded cursor-pointer"
                        />
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleImageUpload(color.id, e.target.files)}
                        className="text-xs text-stone-500 file:mr-2 file:rounded file:border-0 file:bg-[#1c1917] file:px-2.5 file:py-1 file:text-xs file:text-white"
                      />

                      {color.images.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {color.images.map((img, imgI) => (
                            <div key={imgI} className="relative">
                              <img src={img} alt="" className="h-12 w-12 rounded object-cover border" />
                              <button
                                type="button"
                                onClick={() => handleRemoveImage(color.id, imgI)}
                                className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-600 text-white text-[10px]"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddColor}
                    className="w-full rounded-xl border border-dashed py-2 text-xs font-semibold text-stone-600"
                  >
                    + {t("إضافة لون آخر", "Add Color Variant")}
                  </button>
                </div>

                <button type="submit" className="w-full rounded-xl bg-[#1c1917] py-3 text-xs uppercase font-semibold text-white">
                  {editingId ? t("حفظ التعديلات", "Save Changes") : t("إضافة الموديل", "Add Product")}
                </button>
              </form>

              {/* قائمة الموديلات المسجلة */}
              <div className="border-t pt-4">
                <h3 className="font-serif text-sm font-bold mb-3">{t("الموديلات الحالية", "Active Products")}</h3>
                <div className="divide-y border-t border-b">
                  {products.map((p) => (
                    <div key={p.id} className="flex items-center justify-between py-2 text-xs">
                      <div>
                        <span className="font-bold">{isAr ? p.nameAr : p.nameEn}</span>
                        <span className="mx-2 text-stone-400 font-mono">({p.code})</span>
                        <span className="text-emerald-700 font-bold">{p.priceJOD} د.أ</span>
                        <span className="mx-2 text-stone-500">المخزون: {p.stock}</span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleEditProduct(p)} className="rounded border px-2 py-1">
                          تعديل
                        </button>
                        <button onClick={() => handleDeleteProduct(p.id)} className="rounded bg-red-50 text-red-600 px-2 py-1">
                          حذف
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. إدارة الأقسام */}
          {activeAdminTab === "categories" && (
            <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
              <h2 className="font-serif text-lg border-b pb-3 text-[#1c1917]">📂 {t("إدارة أقسام المتجر", "Manage Categories")}</h2>
              <div className="flex gap-2">
                <input
                  placeholder="اسم القسم بالعربي"
                  value={newCatAr}
                  onChange={(e) => setNewCatAr(e.target.value)}
                  className="flex-1 rounded-xl border p-2.5 text-xs"
                />
                <input
                  placeholder="English Name"
                  value={newCatEn}
                  onChange={(e) => setNewCatEn(e.target.value)}
                  className="flex-1 rounded-xl border p-2.5 text-xs"
                />
                <button onClick={handleAddCategory} className="rounded-xl bg-[#1c1917] px-4 py-2 text-xs text-white font-semibold">
                  + إضافة
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {categories.map((c) => (
                  <div key={c.id} className="flex items-center gap-2 rounded-full border bg-stone-50 px-3 py-1 text-xs">
                    <span>{isAr ? c.nameAr : c.nameEn}</span>
                    <button onClick={() => handleRemoveCategory(c.id)} className="text-red-600 font-bold">
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. إدارة الخصومات والكوبونات */}
          {activeAdminTab === "coupons" && (
            <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
              <h2 className="font-serif text-lg border-b pb-3 text-[#1c1917]">🎟️ {t("إدارة أكواد الخصم", "Manage Coupons")}</h2>
              <div className="flex gap-2">
                <input
                  placeholder="رمز الكوبون (مثلاً: SALE20)"
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  className="flex-1 rounded-xl border p-2.5 text-xs font-mono uppercase"
                />
                <input
                  type="number"
                  placeholder="نسبة الخصم %"
                  value={newCouponPercent}
                  onChange={(e) => setNewCouponPercent(parseInt(e.target.value) || 0)}
                  className="w-24 rounded-xl border p-2.5 text-xs font-mono"
                />
                <button onClick={handleAddCoupon} className="rounded-xl bg-[#1c1917] px-4 py-2 text-xs text-white font-semibold">
                  + إضافة
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {coupons.map((cp) => (
                  <div key={cp.code} className="flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-mono">
                    <span>
                      {cp.code} ({cp.discountPercent}%)
                    </span>
                    <button onClick={() => handleRemoveCoupon(cp.code)} className="text-red-600 font-bold">
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. تخصيص التصميم والخطوط والألوان */}
          {activeAdminTab === "theme" && (
            <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
              <h2 className="font-serif text-lg border-b pb-3 text-[#1c1917]">🎨 {t("تخصيص الثيم والألوان والخطوط", "Theme & Style")}</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-[#78716c] mb-1">{t("نوع الخط", "Font Family")}</label>
                  <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} className="w-full rounded-xl border p-2 text-xs bg-white">
                    <option value="font-sans">Tajawal (حديث)</option>
                    <option value="font-serif">Playfair (فاخر)</option>
                    <option value="font-mono">Monospace (تقني)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#78716c] mb-1">{t("لون الخلفية", "Background Color")}</label>
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-9 w-full rounded-xl border cursor-pointer" />
                </div>
                <div>
                  <label className="block text-xs text-[#78716c] mb-1">{t("رابط الواتساب", "WhatsApp Number")}</label>
                  <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="w-full rounded-xl border p-2 text-xs font-mono" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 pt-2">
                <div>
                  <label className="block text-xs text-[#78716c] mb-1">{t("اسم البراند بالعربي", "Arabic Brand Name")}</label>
                  <input value={brandNameAr} onChange={(e) => setBrandNameAr(e.target.value)} className="w-full rounded-xl border p-2 text-xs" />
                </div>
                <div>
                  <label className="block text-xs text-[#78716c] mb-1">{t("اسم البراند بالإنجليزي", "English Brand Name")}</label>
                  <input value={brandNameEn} onChange={(e) => setBrandNameEn(e.target.value)} className="w-full rounded-xl border p-2 text-xs" />
                </div>
              </div>
            </div>
          )}

          {/* 6. الربط السحابي */}
          {activeAdminTab === "cloud" && (
            <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
              <h2 className="font-serif text-lg border-b pb-3 text-[#1c1917]">☁️ {t("إعدادات الربط السحابي (Firebase / Supabase)", "Cloud Integration")}</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  placeholder="API Key"
                  value={cloudConfig.apiKey}
                  onChange={(e) => setCloudConfig({ ...cloudConfig, apiKey: e.target.value })}
                  className="rounded-xl border p-2.5 text-xs font-mono"
                />
                <input
                  placeholder="Project ID"
                  value={cloudConfig.projectId}
                  onChange={(e) => setCloudConfig({ ...cloudConfig, projectId: e.target.value })}
                  className="rounded-xl border p-2.5 text-xs font-mono"
                />
                <input
                  placeholder="Database URL"
                  value={cloudConfig.databaseURL}
                  onChange={(e) => setCloudConfig({ ...cloudConfig, databaseURL: e.target.value })}
                  className="sm:col-span-2 rounded-xl border p-2.5 text-xs font-mono"
                />
              </div>

              <button
                onClick={() => {
                  setCloudConfig({ ...cloudConfig, enabled: true });
                  alert(t("تم حفظ إعدادات الربط السحابي بنجاح!", "Cloud settings saved!"));
                }}
                className="rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow"
              >
                ✅ {t("تفعيل الربط السحابي المباشر", "Enable Cloud Sync")}
              </button>
            </div>
          )}
        </section>
      ) : (
        /* معرض المنتجات الرئيسي والبيع مفرق بالدينار الأردني */
        <section className="mx-auto max-w-7xl px-8 py-12">
          {/* التصفية والبحث */}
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
                  {isAr ? cat.nameAr : cat.nameEn}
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

          {/* شبكة الكتالوج والمعرض */}
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const activeColorIdx = selectedColorMap[product.id] ?? 0;
              const activeColor = product.colors[activeColorIdx] || product.colors;
              const activeQty = selectedQtyMap[product.id] ?? 1;
              const totalPrice = product.priceJOD * activeQty;

              return (
                <article key={product.id} className="flex flex-col justify-between group">
                  <div>
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f0ebe3] rounded-sm">
                      {activeColor?.images?.length ? (
                        <img src={activeColor.images} alt="" className="h-full w-full object-cover transition duration-500" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-[#a88b68] uppercase tracking-widest">
                          {product.code}
                        </div>
                      )}

                      <span className="absolute top-4 right-4 text-[10px] uppercase bg-white/80 backdrop-blur px-2.5 py-1 text-[#1c1917]">
                        {product.code}
                      </span>

                      {product.stock <= 5 && (
                        <span className="absolute top-4 left-4 text-[10px] uppercase bg-red-600 text-white font-bold px-2.5 py-1 shadow animate-pulse">
                          🔥 {t(`متبقي ${product.stock} قطع فقط!`, `Only ${product.stock} left!`)}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 space-y-2">
                      <div className="flex items-baseline justify-between">
                        <h3 className="font-serif text-lg text-[#1c1917]">{isAr ? product.nameAr : product.nameEn}</h3>
                        <span className="text-sm font-semibold text-[#1c1917]">{product.priceJOD.toFixed(2)} د.أ</span>
                      </div>

                      <p className="text-xs leading-relaxed text-[#78716c] line-clamp-2">{isAr ? product.descAr : product.descEn}</p>

                      {/* اختيار المقاس */}
                      <div className="pt-2 flex items-center justify-between text-[11px] text-[#78716c] border-t border-[#e7e2db]">
                        <span>{t("اختر المقاس:", "Select Size:")}</span>
                        <div className="flex gap-1">
                          {product.sizes.map((sz) => (
                            <button
                              key={sz}
                              onClick={() => setSelectedSizeMap((prev) => ({ ...prev, [product.id]: sz }))}
                              className={`px-2 py-0.5 text-[10px] border font-mono ${
                                (selectedSizeMap[product.id] || product.sizes) === sz ? "border-[#1c1917] bg-[#1c1917] text-white" : "bg-white"
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#e7e2db] flex items-center justify-between">
                    <div>
                      <span className="block text-[9px] uppercase tracking-wider text-[#a8a29e]">{t("الإجمالي", "Total")}</span>
                      <span className="text-sm font-semibold text-[#1c1917]">{totalPrice.toFixed(2)} د.أ</span>
                    </div>

                    <button
                      onClick={() => {
                        setCheckoutProduct(product);
                        setOrderConfirmed(false);
                      }}
                      className="rounded-full bg-[#1c1917] px-6 py-2.5 text-xs tracking-wider uppercase font-medium text-white transition hover:bg-[#a88b68]"
                    >
                      {t("تثبيت الطلب 🛒", "Checkout Now")}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* نافذة تثبيت الطلب الشاملة والفاتورة */}
      {checkoutProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-serif text-lg font-bold text-[#1c1917]">🛍️ {t("تأكيد وتثبيت الطلب", "Checkout Order")}</h3>
              <button onClick={() => setCheckoutProduct(null)} className="text-lg font-bold text-stone-400">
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

                {/* التنبيه البصري الذكي للزبون المميز والملغي */}
                {customerStats.isVIP && (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-2 text-xs text-amber-800">
                    👑 أهلاً بك! أنت زبون مميز لدينا (طلبياتك السابقة: {customerStats.orderCount}).
                  </div>
                )}

                {customerStats.isFlagged && (
                  <div className="rounded-xl border border-red-300 bg-red-50 p-2 text-xs text-red-800 font-bold">
                    ⚠️ تنبيه للمسؤول: هذا الرقم لديه سجل إلغاء طلب سابق.
                  </div>
                )}

                <input
                  placeholder={t("العنوان التفصيلي والمدينة", "Address & City")}
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full rounded-xl border p-2.5 text-xs"
                />

                {/* كود الخصم */}
                <div className="flex gap-2">
                  <input
                    placeholder={t("كود الخصم (إن وجد)", "Promo Code")}
                    value={appliedCouponCode}
                    onChange={(e) => setAppliedCouponCode(e.target.value)}
                    className="flex-1 rounded-xl border p-2 text-xs font-mono uppercase"
                  />
                  <button onClick={handleApplyCoupon} className="rounded-xl border border-[#1c1917] px-3 py-2 text-xs font-bold">
                    تطبيق
                  </button>
                </div>

                <div className="border-t pt-3 flex items-center justify-between">
                  <span className="text-lg font-bold text-[#1c1917]">
                    {(checkoutProduct.priceJOD * (selectedQtyMap[checkoutProduct.id] ?? 1) * (1 - discountPercent / 100)).toFixed(2)} د.أ
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => handleFinalizeOrder(true)} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white">
                      📲 عبر الواتساب
                    </button>
                    <button onClick={() => handleFinalizeOrder(false)} className="rounded-xl bg-[#1c1917] px-4 py-2.5 text-xs font-bold text-white">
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

                {lastOrderRecord && (
                  <button
                    onClick={() => handlePrintInvoice(lastOrderRecord)}
                    className="rounded-xl bg-[#1c1917] px-6 py-2.5 text-xs font-bold text-white shadow-lg flex items-center gap-2 mx-auto"
                  >
                    🖨️ {t("طباعة الفاتورة الرسمية (PDF)", "Print Invoice (PDF)")}
                  </button>
                )}

                <button onClick={() => setCheckoutProduct(null)} className="block text-xs text-stone-500 mx-auto underline pt-2">
                  {t("إغلاق والعودة للمتجر", "Close")}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}