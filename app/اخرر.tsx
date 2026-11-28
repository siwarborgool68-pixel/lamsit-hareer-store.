"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

// تهيئة عميل Supabase للواجهة الأمامية
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// --- الأنواع والتصريحات (TypeScript Interfaces) ---
export interface ProductVariant {
  id: string;
  product_id: string;
  color_name: string;
  color_hex: string;
  size: string;
  sku: string;
  stock_quantity: number;
  images: string[];
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  base_price: number;
  cost_price: number;
  is_active: boolean;
  variants: ProductVariant[];
}

export interface CartItem {
  variant_id: string;
  product_id: string;
  title: string;
  color_name: string;
  color_hex: string;
  size: string;
  price: number;
  quantity: number;
  max_stock: number;
  image: string;
}

export interface OrderTrackResult {
  order_number: string;
  status: string;
  total_amount: number;
  created_at: string;
  shipping_address: string;
  order_items: Array<{
    color_name: string;
    size: string;
    quantity: number;
    unit_price: number;
  }>;
}

export default function LamsatHareerStore() {
  // --- الحالات العامة (Global State) ---
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>("");

  // السلة والتنقل
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isGiftWrap, setIsGiftWrap] = useState<boolean>(false);
  const [giftNote, setGiftNote] = useState<string>("");

  // التتبع وتأكيد الطلب
  const [isTrackOpen, setIsTrackOpen] = useState<boolean>(false);
  const [trackOrderNum, setTrackOrderNum] = useState<string>("");
  const [trackPhone, setTrackPhone] = useState<string>("");
  const [trackResult, setTrackResult] = useState<OrderTrackResult | null>(null);
  const [trackError, setTrackError] = useState<string>("");

  // نموذج الدفع والطلب
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    phone: "",
    city: "الرياض",
    address: "",
    paymentMethod: "mada",
  });
  const [isSubmittingOrder, setIsSubmittingOrder] = useState<boolean>(false);
  const [completedOrderNum, setCompletedOrderNum] = useState<string>("");

  // لوحة التحكم الإدارية
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [adminToken, setAdminToken] = useState<string>("");
  const [adminPassword, setAdminPassword] = useState<string>("");
  const [adminAuthError, setAdminAuthError] = useState<string>("");
  const [adminOrders, setAdminOrders] = useState<any[]>([]);

  // --- جلب البيانات من Supabase عند التحميل ---
  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    setLoading(true);
    try {
      const { data: prods, error: prodErr } = await supabase
        .from("products")
        .select(`
          id, title, slug, description, base_price, cost_price, is_active,
          product_variants (
            id, product_id, color_name, color_hex, size, sku, stock_quantity, images
          )
        `)
        .eq("is_active", true);

      if (prodErr) throw prodErr;

      const formatted: Product[] = (prods || []).map((p: any) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        description: p.description,
        base_price: Number(p.base_price),
        cost_price: Number(p.cost_price),
        is_active: p.is_active,
        variants: p.product_variants || [],
      }));

      setProducts(formatted);
      if (formatted.length > 0) {
        selectProduct(formatted[0]);
      }
    } catch (err) {
      console.error("خطأ في جلب المنتجات:", err);
    } finally {
      setLoading(false);
    }
  }

  // اختيار منتج وضبط المتغير الافتراضي
  function selectProduct(product: Product) {
    setSelectedProduct(product);
    if (product.variants && product.variants.length > 0) {
      const defaultVariant = product.variants[0];
      setSelectedVariant(defaultVariant);
      setSelectedImage(defaultVariant.images?.[0] || "/placeholder-silk.jpg");
    }
  }

  // تغيير اللون المختارات وتحديث المعرض
  function handleColorChange(colorName: string) {
    if (!selectedProduct) return;
    const variantMatch = selectedProduct.variants.find((v) => v.color_name === colorName);
    if (variantMatch) {
      setSelectedVariant(variantMatch);
      if (variantMatch.images && variantMatch.images.length > 0) {
        setSelectedImage(variantMatch.images[0]);
      }
    }
  }

  // إضافة منتج للسلة مع فحص المخزون
  function addToCart() {
    if (!selectedProduct || !selectedVariant) return;

    if (selectedVariant.stock_quantity <= 0) {
      alert("عفواً، هذا اللون والمقاس غير متوفر حالياً بالمخزون.");
      return;
    }

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.variant_id === selectedVariant.id);
      if (existingIndex > -1) {
        const updated = [...prevCart];
        const currentQty = updated[existingIndex].quantity;
        if (currentQty + 1 > selectedVariant.stock_quantity) {
          alert(`لا يمكنك إضافة أكثر من ${selectedVariant.stock_quantity} قطع من هذا المتغير.`);
          return prevCart;
        }
        updated[existingIndex].quantity += 1;
        return updated;
      } else {
        return [
          ...prevCart,
          {
            variant_id: selectedVariant.id,
            product_id: selectedProduct.id,
            title: selectedProduct.title,
            color_name: selectedVariant.color_name,
            color_hex: selectedVariant.color_hex,
            size: selectedVariant.size,
            price: selectedProduct.base_price,
            quantity: 1,
            max_stock: selectedVariant.stock_quantity,
            image: selectedImage || "/placeholder-silk.jpg",
          },
        ];
      }
    });

    setIsCartOpen(true);
  }

  // حساب الإجمالي
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const giftWrapFee = isGiftWrap ? 15 : 0;
  const shippingFee = cartSubtotal > 300 || cart.length === 0 ? 0 : 25;
  const grandTotal = cartSubtotal + giftWrapFee + shippingFee;

  // إرسال الطلب للسيرفر والتحقق من الأسعار الذرية
  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;

    setIsSubmittingOrder(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerInfo.name,
          customer_phone: customerInfo.phone,
          shipping_address: customerInfo.address,
          city: customerInfo.city,
          payment_method: customerInfo.paymentMethod,
          cart_items: cart.map((i) => ({ variant_id: i.variant_id, quantity: i.quantity })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل إتمام الطلب");

      setCompletedOrderNum(data.orderNumber);
      setCart([]);
      alert(`تم تسجيل طلبك بنجاح! رقم الطلب: ${data.orderNumber}`);
      setIsCartOpen(false);
    } catch (err: any) {
      alert(`خطأ: ${err.message}`);
    } finally {
      setIsSubmittingOrder(false);
    }
  }

  // تتبع الطلب
  async function handleTrackOrder(e: React.FormEvent) {
    e.preventDefault();
    setTrackError("");
    setTrackResult(null);

    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: trackOrderNum, phone: trackPhone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر تتبع الطلب");
      setTrackResult(data.order);
    } catch (err: any) {
      setTrackError(err.message);
    }
  }

  // تسجيل دخول الإدارة الآمن
  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setAdminAuthError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: adminPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "كلمة المرور غير صحيحة");
      setAdminToken(data.token);
      fetchAdminOrders();
    } catch (err: any) {
      setAdminAuthError(err.message);
    }
  }

  async function fetchAdminOrders() {
    const { data } = await supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false });
    setAdminOrders(data || []);
  }

  // تصدير XLSX والنسخ الاحتياطي
  function exportExcel() {
    window.open("/api/admin/export-xlsx", "_blank");
  }

  function downloadBackup() {
    window.open("/api/admin/backup", "_blank");
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans" dir="rtl">
      {/* 1. الشريط العلوي (Navbar) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-amber-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-amber-950">لمسة حرير ✨</h1>
            <span className="text-xs bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full font-medium hidden sm:inline">
              حرير توت 100%
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsTrackOpen(true)}
              className="text-sm font-medium text-amber-900 hover:text-amber-700 transition"
            >
              📦 تتبع طلبك
            </button>
            <button
              onClick={() => setIsAdminOpen(true)}
              className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition"
            >
              🔐 الإدارة
            </button>
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative bg-amber-950 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-amber-900 transition flex items-center gap-2"
            >
              <span>🛒 السلة</span>
              {cart.length > 0 && (
                <span className="bg-amber-500 text-amber-950 text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {cart.reduce((a, b) => a + b.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 2. عرض المنتج والمعرض */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-20 text-amber-900 font-medium">جاري تحميل تشكيلة الحرير الفاخرة...</div>
        ) : selectedProduct ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white p-6 sm:p-10 rounded-3xl border border-amber-100 shadow-sm">
            {/* معرض الصور التفاعلي */}
            <div className="space-y-4">
              <div className="aspect-square rounded-2xl overflow-hidden bg-neutral-100 border border-amber-100">
                <img
                  src={selectedImage}
                  alt={selectedProduct.title}
                  className="w-full h-full object-cover transition-all duration-500 hover:scale-105"
                />
              </div>

              {selectedVariant && selectedVariant.images && selectedVariant.images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {selectedVariant.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(img)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition ${
                        selectedImage === img ? "border-amber-900 scale-105" : "border-transparent opacity-70"
                      }`}
                    >
                      <img src={img} alt="مصغّر" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* تفاصيل المنتج واختيار اللون والمقاس والمخزون */}
            <div className="flex flex-col justify-between space-y-6">
              <div>
                <h2 className="text-3xl font-bold text-neutral-900">{selectedProduct.title}</h2>
                <p className="text-2xl font-semibold text-amber-900 mt-2">{selectedProduct.base_price} ر.س</p>
                <p className="text-neutral-600 text-sm mt-4 leading-relaxed">{selectedProduct.description}</p>

                {/* اختيار اللون */}
                <div className="mt-6">
                  <label className="block text-sm font-semibold text-neutral-800 mb-2">اللون المختار:</label>
                  <div className="flex gap-3">
                    {Array.from(new Set(selectedProduct.variants.map((v) => v.color_name))).map((colorName) => {
                      const v = selectedProduct.variants.find((item) => item.color_name === colorName);
                      const isSelected = selectedVariant?.color_name === colorName;
                      return (
                        <button
                          key={colorName}
                          onClick={() => handleColorChange(colorName)}
                          className={`flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-medium transition ${
                            isSelected ? "border-amber-900 bg-amber-50 text-amber-950 font-bold" : "border-neutral-200"
                          }`}
                        >
                          <span className="w-3.5 h-3.5 rounded-full border" style={{ backgroundColor: v?.color_hex }} />
                          {colorName}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* اختيار المقاس والمخزون المستقل */}
                <div className="mt-6">
                  <label className="block text-sm font-semibold text-neutral-800 mb-2">المقاس:</label>
                  <div className="flex gap-2">
                    {selectedProduct.variants
                      .filter((v) => v.color_name === selectedVariant?.color_name)
                      .map((v) => {
                        const isSelected = selectedVariant?.id === v.id;
                        const isOutOfStock = v.stock_quantity <= 0;
                        return (
                          <button
                            key={v.id}
                            disabled={isOutOfStock}
                            onClick={() => setSelectedVariant(v)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                              isSelected
                                ? "bg-amber-950 text-white border-amber-950"
                                : isOutOfStock
                                ? "bg-neutral-100 text-neutral-400 border-neutral-200 cursor-not-allowed line-through"
                                : "bg-white text-neutral-800 border-neutral-200 hover:border-amber-900"
                            }`}
                          >
                            {v.size} {isOutOfStock && "(نفد)"}
                          </button>
                        );
                      })}
                  </div>
                </div>

                {selectedVariant && (
                  <div className="mt-4 text-xs font-medium text-neutral-500">
                    المخزون المتاح لهذا المتغير:{" "}
                    <span className={selectedVariant.stock_quantity > 0 ? "text-emerald-700 font-bold" : "text-rose-600 font-bold"}>
                      {selectedVariant.stock_quantity > 0 ? `${selectedVariant.stock_quantity} قطعة` : "غير متوفر"}
                    </span>
                  </div>
                )}
              </div>

              <button
                onClick={addToCart}
                disabled={!selectedVariant || selectedVariant.stock_quantity <= 0}
                className="w-full py-4 bg-amber-950 hover:bg-amber-900 text-white font-bold rounded-2xl shadow-lg transition disabled:bg-neutral-300 disabled:cursor-not-allowed"
              >
                {selectedVariant && selectedVariant.stock_quantity > 0 ? "إضافة إلى السلة 🛍️" : "المنتج غير متوفر حالياً"}
              </button>
            </div>
          </div>
        ) : null}
      </main>

      {/* 3. نافذة السلة الجانبية (Cart Drawer) */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex justify-between items-center border-b pb-4">
                <h3 className="text-lg font-bold text-neutral-900">سلة التسوق 🛒</h3>
                <button onClick={() => setIsCartOpen(false)} className="text-neutral-500 hover:text-black font-bold">
                  ✕
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-16 text-neutral-500 text-sm">السلة فارغة حالياً</div>
              ) : (
                <div className="divide-y my-4">
                  {cart.map((item) => (
                    <div key={item.variant_id} className="py-3 flex gap-3 items-center">
                      <img src={item.image} alt={item.title} className="w-14 h-14 object-cover rounded-lg border" />
                      <div className="flex-1 text-xs">
                        <h4 className="font-bold text-neutral-900">{item.title}</h4>
                        <p className="text-neutral-500">اللون: {item.color_name} | المقاس: {item.size}</p>
                        <p className="text-amber-900 font-bold mt-1">{item.price} ر.س</p>
                      </div>
                      <span className="text-xs font-bold">الكمية: {item.quantity}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t pt-4 space-y-3">
                <label className="flex items-center justify-between text-xs font-semibold text-neutral-800 bg-amber-50/60 p-3 rounded-xl border border-amber-100 cursor-pointer">
                  <span>إضافة تغليف فاخر كهدية (+15 ر.س) 🎁</span>
                  <input
                    type="checkbox"
                    checked={isGiftWrap}
                    onChange={(e) => setIsGiftWrap(e.target.checked)}
                    className="accent-amber-900"
                  />
                </label>

                <div className="text-xs space-y-1.5 text-neutral-600">
                  <div className="flex justify-between"><span>المجموع الفرعي:</span><span>{cartSubtotal} ر.س</span></div>
                  {isGiftWrap && <div className="flex justify-between"><span>رسوم التغليف:</span><span>15 ر.س</span></div>}
                  <div className="flex justify-between"><span>الشحن:</span><span>{shippingFee === 0 ? "مجاني 🎉" : `${shippingFee} ر.س`}</span></div>
                  <div className="flex justify-between text-sm font-bold text-amber-950 pt-2 border-t">
                    <span>الإجمالي الكلي:</span><span>{grandTotal} ر.س</span>
                  </div>
                </div>

                <form onSubmit={handleCheckoutSubmit} className="space-y-2 pt-2">
                  <input
                    type="text"
                    required
                    placeholder="الاسم الكامل"
                    value={customerInfo.name}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                    className="w-full p-2.5 text-xs border rounded-xl"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="رقم الجوال (05xxxxxxxx)"
                    value={customerInfo.phone}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                    className="w-full p-2.5 text-xs border rounded-xl"
                  />
                  <input
                    type="text"
                    required
                    placeholder="عنوان التوصيل والحي"
                    value={customerInfo.address}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}
                    className="w-full p-2.5 text-xs border rounded-xl"
                  />

                  <button
                    type="submit"
                    disabled={isSubmittingOrder}
                    className="w-full py-3 bg-amber-950 text-white font-bold rounded-xl text-xs hover:bg-amber-900 transition disabled:bg-neutral-400"
                  >
                    {isSubmittingOrder ? "جاري التأكيد مع الداتا بيز..." : `تأكيد الدفع والطلب (${grandTotal} ر.س)`}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. نافذة التتبع */}
      {isTrackOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-neutral-900">تتبع طلبك 📦</h3>
              <button onClick={() => setIsTrackOpen(false)} className="text-neutral-400 hover:text-black">✕</button>
            </div>

            <form onSubmit={handleTrackOrder} className="space-y-3">
              <input
                type="text"
                required
                placeholder="رقم الطلب (مثال: LH-123456)"
                value={trackOrderNum}
                onChange={(e) => setTrackOrderNum(e.target.value)}
                className="w-full p-3 border rounded-xl text-xs"
              />
              <input
                type="tel"
                required
                placeholder="رقم الجوال للتحقق"
                value={trackPhone}
                onChange={(e) => setTrackPhone(e.target.value)}
                className="w-full p-3 border rounded-xl text-xs"
              />
              <button type="submit" className="w-full py-2.5 bg-amber-950 text-white font-bold rounded-xl text-xs">
                استعلام
              </button>
            </form>

            {trackError && <div className="text-xs text-rose-600 font-medium text-center">{trackError}</div>}
            {trackResult && (
              <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-100 text-xs space-y-2">
                <p><strong>حالة الطلب:</strong> <span className="font-bold text-amber-900">{trackResult.status}</span></p>
                <p><strong>المبلغ الإجمالي:</strong> {trackResult.total_amount} ر.س</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. لوحة الإدارة */}
      {isAdminOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-neutral-900">لوحة الإدارة والمبيعات 🔐</h3>
              <button onClick={() => setIsAdminOpen(false)} className="text-neutral-400 hover:text-black">✕</button>
            </div>

            {!adminToken ? (
              <form onSubmit={handleAdminLogin} className="space-y-3 max-w-xs mx-auto py-8">
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full p-3 border rounded-xl text-xs"
                  placeholder="كلمة المرور الإدارية"
                />
                {adminAuthError && <p className="text-xs text-rose-600">{adminAuthError}</p>}
                <button type="submit" className="w-full py-2.5 bg-amber-950 text-white font-bold rounded-xl text-xs">
                  دخول
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex gap-3 border-b pb-3">
                  <button onClick={exportExcel} className="px-3 py-1.5 bg-emerald-700 text-white text-xs font-bold rounded-lg">
                    📊 تصدير Excel
                  </button>
                  <button onClick={downloadBackup} className="px-3 py-1.5 bg-neutral-800 text-white text-xs font-bold rounded-lg">
                    💾 نسخ احتياطي JSON
                  </button>
                </div>

                <div className="divide-y text-xs">
                  <h4 className="font-bold text-neutral-800 mb-2">أحدث الطلبات:</h4>
                  {adminOrders.map((ord) => (
                    <div key={ord.id} className="py-2.5 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-neutral-900">{ord.order_number} - {ord.customer_name}</p>
                        <p className="text-neutral-500">{ord.customer_phone} | {ord.city}</p>
                      </div>
                      <span className="font-bold text-amber-900">{ord.total_amount} ر.س</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
`,TargetFile: