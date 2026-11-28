"use client";

import { useEffect, useState, type FormEvent } from "react";

type Distribution = Record<string, Record<string, number>>;
type ColorVariant = {
  id: number;
  nameAr: string;
  nameEn: string;
  hex: string;
  images: string[];
  distribution: Distribution;
};
type Product = {
  id: number;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  code: string;
  category: string;
  sizes: string[];
  packs: number[];
  colors: ColorVariant[];
  wholesale: string;
  retail: string;
};
type ProductForm = Omit<Product, "id">;

const categories = [
  { id: "women", ar: "ملابس نسائية", en: "Women's Clothing" },
  { id: "men", ar: "ملابس رجالية", en: "Men's Clothing" },
  { id: "kids", ar: "ملابس أطفال", en: "Kids' Clothing" },
  { id: "home", ar: "ملابس منزلية", en: "Homewear" },
  { id: "occasion", ar: "ملابس مناسبات", en: "Occasion Wear" },
];

function makeDistribution(packs: number[], sizes: string[], colorCount: number, colorIndex: number): Distribution {
  const result: Distribution = {};
  for (const pack of packs) {
    const colorPieces = Math.floor(pack / colorCount) + (colorIndex < pack % colorCount ? 1 : 0);
    const sizeCount = Math.max(sizes.length, 1);
    const base = Math.floor(colorPieces / sizeCount);
    const remainder = colorPieces % sizeCount;
    result[String(pack)] = {};
    sizes.forEach((size, index) => {
      result[String(pack)][size] = base + (index < remainder ? 1 : 0);
    });
  }
  return result;
}

function makeColor(packs: number[], sizes: string[], colorCount = 1, colorIndex = 0): ColorVariant {
  return {
    id: Date.now() + Math.floor(Math.random() * 100000),
    nameAr: "",
    nameEn: "",
    hex: "#d99eaf",
    images: [],
    distribution: makeDistribution(packs, sizes, colorCount, colorIndex),
  };
}

function makeEmptyProduct(): ProductForm {
  const sizes = ["38", "40", "42", "44"];
  const packs = [12, 16];
  return {
    nameAr: "",
    nameEn: "",
    descAr: "",
    descEn: "",
    code: "",
    category: "women",
    sizes,
    packs,
    colors: [makeColor(packs, sizes)],
    wholesale: "",
    retail: "",
  };
}

function normalizeProduct(product: Product): Product {
  const packs = Array.isArray(product.packs) && product.packs.length ? product.packs : [12, 16];
  const sizes = Array.isArray(product.sizes) && product.sizes.length ? product.sizes : ["38", "40", "42", "44"];
  const rawColors = Array.isArray(product.colors) && product.colors.length ? product.colors : [makeColor(packs, sizes)];
  return {
    ...product,
    packs,
    sizes,
    colors: rawColors.map((color, index) => ({
      ...color,
      images: Array.isArray(color.images) ? color.images : [],
      distribution: color.distribution || makeDistribution(packs, sizes, rawColors.length, index),
    })),
  };
}

function colorPackTotal(color: ColorVariant, pack: number): number {
  const row = color.distribution?.[String(pack)] || {};
  return Object.values(row).reduce((sum, quantity) => sum + Number(quantity || 0), 0);
}

function packTotal(product: Product, pack: number): number {
  return product.colors.reduce((sum, color) => sum + colorPackTotal(color, pack), 0);
}

export default function Home() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const ar = lang === "ar";
  const t = (arabic: string, english: string) => (ar ? arabic : english);

  const [admin, setAdmin] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState<ProductForm>(makeEmptyProduct());
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [activeColor, setActiveColor] = useState<Record<number, number>>({});
  const [activeImage, setActiveImage] = useState<Record<string, number>>({});
  const [activePack, setActivePack] = useState<Record<number, number>>({});
  const [whatsapp, setWhatsapp] = useState("");
  const [brandName, setBrandName] = useState("YOUR BRAND");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("fashion-products-v4") || localStorage.getItem("fashion-products-v3") || localStorage.getItem("fashion-products-v2");
      const phone = localStorage.getItem("fashion-whatsapp");
      const brand = localStorage.getItem("fashion-brand");
      if (saved) {
        const parsed = JSON.parse(saved) as Product[];
        setProducts(Array.isArray(parsed) ? parsed.map(normalizeProduct) : []);
      }
      if (phone) setWhatsapp(phone);
      if (brand) setBrandName(brand);
    } catch {
      setNotice("تعذر تحميل البيانات القديمة. يمكنك إضافة المنتجات من جديد.");
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("fashion-products-v4", JSON.stringify(products));
    } catch {
      setNotice(t("مساحة التخزين ممتلئة. قللي حجم الصور أو عددها.", "Browser storage is full. Reduce image size or quantity."));
    }
  }, [products, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("fashion-whatsapp", whatsapp);
    localStorage.setItem("fashion-brand", brandName);
  }, [whatsapp, brandName, loaded]);

  function updateForm<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm(current => ({ ...current, [key]: value }));
  }

  function updatePacks(value: string) {
    const packs = Array.from(new Set(value.split(",").map(part => Number(part.trim())).filter(number => Number.isInteger(number) && number > 0 && number <= 500)));
    setForm(current => ({
      ...current,
      packs,
      colors: current.colors.map((color, index) => ({
        ...color,
        distribution: makeDistribution(packs, current.sizes, current.colors.length, index),
      })),
    }));
  }

  function updateSizes(value: string) {
    const sizes = Array.from(new Set(value.split(",").map(part => part.trim()).filter(Boolean)));
    setForm(current => ({
      ...current,
      sizes,
      colors: current.colors.map((color, index) => ({
        ...color,
        distribution: makeDistribution(current.packs, sizes, current.colors.length, index),
      })),
    }));
  }

  function addColor() {
    setForm(current => {
      const colors = [...current.colors, makeColor(current.packs, current.sizes)];
      return {
        ...current,
        colors: colors.map((color, index) => ({
          ...color,
          distribution: makeDistribution(current.packs, current.sizes, colors.length, index),
        })),
      };
    });
  }

  function removeColor(id: number) {
    if (form.colors.length <= 1) {
      alert(t("يجب أن يبقى لون واحد على الأقل.", "At least one color is required."));
      return;
    }
    setForm(current => {
      const colors = current.colors.filter(color => color.id !== id);
      return {
        ...current,
        colors: colors.map((color, index) => ({
          ...color,
          distribution: makeDistribution(current.packs, current.sizes, colors.length, index),
        })),
      };
    });
  }

  function updateColor<K extends keyof ColorVariant>(id: number, key: K, value: ColorVariant[K]) {
    setForm(current => ({
      ...current,
      colors: current.colors.map(color => color.id === id ? { ...color, [key]: value } : color),
    }));
  }

  function updateDistribution(colorId: number, pack: number, size: string, value: number) {
    setForm(current => ({
      ...current,
      colors: current.colors.map(color => {
        if (color.id !== colorId) return color;
        return {
          ...color,
          distribution: {
            ...color.distribution,
            [String(pack)]: {
              ...(color.distribution[String(pack)] || {}),
              [size]: Math.max(0, Math.floor(value || 0)),
            },
          },
        };
      }),
    }));
  }

  function uploadImages(colorId: number, files: FileList | null) {
    if (!files || files.length === 0) return;
    const selected = Array.from(files);
    if (selected.some(file => !file.type.startsWith("image/"))) {
      alert(t("اختاري ملفات صور فقط.", "Please select image files only."));
      return;
    }
    if (selected.some(file => file.size > 1024 * 1024)) {
      alert(t("يجب أن يكون حجم كل صورة أقل من 1 ميجابايت.", "Each image must be under 1 MB."));
      return;
    }
    Promise.all(selected.map(file => new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Image read failed"));
      reader.readAsDataURL(file);
    }))).then(images => {
      setForm(current => ({
        ...current,
        colors: current.colors.map(color => color.id === colorId ? { ...color, images: [...color.images, ...images] } : color),
      }));
    }).catch(() => alert(t("تعذر قراءة الصور.", "Could not read the selected images.")));
  }

  function removeImage(colorId: number, imageIndex: number) {
    setForm(current => ({
      ...current,
      colors: current.colors.map(color => color.id === colorId ? { ...color, images: color.images.filter((_, index) => index !== imageIndex) } : color),
    }));
  }

  function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.nameAr.trim() || !form.nameEn.trim() || !form.code.trim()) {
      alert(t("أدخلي اسم المنتج باللغتين والكود.", "Enter the product name in both languages and its code."));
      return;
    }
    if (!form.colors.length || !form.sizes.length || !form.packs.length) {
      alert(t("أضيفي لوناً ومقاساً وسيرياً واحداً على الأقل.", "Add at least one color, size and pack."));
      return;
    }
    if (form.colors.some(color => !color.nameAr.trim() || !color.nameEn.trim())) {
      alert(t("أدخلي اسم كل لون باللغتين.", "Enter every color name in both languages."));
      return;
    }
    for (const pack of form.packs) {
      const total = form.colors.reduce((sum, color) => sum + colorPackTotal(color, pack), 0);
      if (total !== pack) {
        alert(t(
          "توزيع سيري " + pack + " يجب أن يساوي " + pack + " قطعة. المجموع الحالي " + total + ".",
          "The " + pack + "-piece pack must total " + pack + ". Current total: " + total + "."
        ));
        return;
      }
    }
    const product: Product = { ...form, id: editingId ?? Date.now() };
    setProducts(current => editingId === null ? [...current, product] : current.map(item => item.id === editingId ? product : item));
    setForm(makeEmptyProduct());
    setEditingId(null);
    setNotice(t("تم حفظ المنتج بنجاح.", "Product saved successfully."));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editProduct(product: Product) {
    const normalized = normalizeProduct(product);
    const { id, ...data } = normalized;
    setForm(JSON.parse(JSON.stringify(data)) as ProductForm);
    setEditingId(id);
    setAdmin(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteProduct(id: number) {
    if (!confirm(t("هل أنت متأكدة من حذف المنتج؟", "Are you sure you want to delete this product?"))) return;
    setProducts(current => current.filter(product => product.id !== id));
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(makeEmptyProduct());
  }

  function orderProduct(product: Product, pack: number) {
    const colorDetails = product.colors.map(color => {
      const distribution = Object.entries(color.distribution[String(pack)] || {})
        .map(([size, quantity]) => size + ": " + quantity)
        .join(", ");
      return (ar ? color.nameAr : color.nameEn) + " - " + colorPackTotal(color, pack) + " pcs (" + distribution + ")";
    }).join("\n");
    const message = [
      "Product: " + (ar ? product.nameAr : product.nameEn),
      "Code: " + product.code,
      "Pack: " + pack + " pieces",
      "Colors and size distribution:",
      colorDetails,
      "Wholesale pack price: " + (product.wholesale || "On request"),
    ].join("\n");
    const number = whatsapp.replace(/\D/g, "");
    const url = number
      ? "https://wa.me/" + number + "?text=" + encodeURIComponent(message)
      : "https://wa.me/?text=" + encodeURIComponent(message);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const filteredProducts = products.filter(product => {
    const name = ar ? product.nameAr : product.nameEn;
    const matchesSearch = name.toLowerCase().includes(search.toLowerCase()) || product.code.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (category === "all" || product.category === category);
  });

  return (
    <main dir={ar ? "rtl" : "ltr"} className="min-h-screen bg-[#faf8f6] text-[#302a2b]">
      <header className="sticky top-0 z-30 border-b border-[#eee6e2] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-5">
          <div>
            <h1 className="text-2xl font-black">{brandName}</h1>
            <p className="text-xs text-gray-400">{t("كتالوج الملابس بالجملة", "WHOLESALE CLOTHING CATALOG")}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setLang(ar ? "en" : "ar")} className="rounded-full border px-4 py-2 text-sm font-bold">{ar ? "EN" : "عربي"}</button>
            <button onClick={() => { setAdmin(value => !value); cancelEdit(); setNotice(""); }} className="rounded-full bg-[#302a2b] px-4 py-2 text-sm text-white">
              {admin ? t("عرض الكتالوج", "View Catalog") : t("إدارة المنتجات", "Manage Products")}
            </button>
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-l from-[#eee2e5] to-[#f8f4f0] px-6 py-16 text-center">
        <p className="mb-4 text-xs tracking-[4px] text-[#a87989]">WHOLESALE COLLECTION</p>
        <h2 className="text-4xl font-bold leading-relaxed md:text-5xl">{t("تشكيلة مميزة", "Exclusive Collection")}<br /><span className="text-[#b77c91]">{t("لتجارنا", "For Our Traders")}</span></h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-gray-600">{t("موديلات متنوعة وأسعار خاصة بالجملة", "Fashion styles and special wholesale prices")}</p>
      </section>

      {notice && <div className="mx-auto mt-5 max-w-5xl px-5"><div className="rounded-xl bg-[#f5edf0] p-3 text-sm">{notice}<button onClick={() => setNotice("")} className="mx-3 font-bold">×</button></div></div>}

      {admin ? (
        <section className="mx-auto max-w-5xl px-5 py-12">
          <h2 className="mb-2 text-3xl font-bold">{editingId !== null ? t("تعديل الموديل", "Edit Product") : t("إضافة موديل جديد", "Add New Product")}</h2>
          <p className="mb-8 text-sm text-gray-500">{t("كل تفاصيل المنتجات قابلة للتعديل من هذه اللوحة.", "Manage all product details from this panel.")}</p>

          <div className="mb-6 rounded-2xl border bg-white p-5">
            <h3 className="mb-3 font-bold">{t("إعدادات المتجر", "Store Settings")}</h3>
            <label className="mb-4 block text-sm font-semibold">{t("اسم المتجر", "Store Name")}
              <input value={brandName} onChange={event => setBrandName(event.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" />
            </label>
            <label className="block text-sm font-semibold">{t("رقم واتساب مع رمز الدولة", "WhatsApp Number with Country Code")}
              <input value={whatsapp} onChange={event => setWhatsapp(event.target.value)} placeholder="9627XXXXXXXX" className="mt-2 w-full rounded-xl border p-3 font-normal" />
            </label>
          </div>

          <form onSubmit={saveProduct} className="space-y-6 rounded-2xl border bg-white p-6 shadow-sm">
            <h3 className="border-b pb-3 font-bold">{t("معلومات المنتج", "Product Information")}</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="text-sm font-semibold">{t("الاسم بالعربي", "Arabic Name")}
                <input required value={form.nameAr} onChange={event => updateForm("nameAr", event.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" placeholder="اسم المنتج" />
              </label>
              <label className="text-sm font-semibold">English Name
                <input required value={form.nameEn} onChange={event => updateForm("nameEn", event.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" placeholder="Product name" />
              </label>
              <label className="text-sm font-semibold">{t("كود الموديل", "Product Code")}
                <input required value={form.code} onChange={event => updateForm("code", event.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" placeholder="GA26263" />
              </label>
              <label className="text-sm font-semibold">{t("القسم", "Category")}
                <select value={form.category} onChange={event => updateForm("category", event.target.value)} className="mt-2 w-full rounded-xl border bg-white p-3 font-normal">
                  {categories.map(item => <option key={item.id} value={item.id}>{ar ? item.ar : item.en}</option>)}
                </select>
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="text-sm font-semibold">{t("الوصف بالعربي", "Arabic Description")}
                <textarea value={form.descAr} onChange={event => updateForm("descAr", event.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" rows={3} />
              </label>
              <label className="text-sm font-semibold">English Description
                <textarea value={form.descEn} onChange={event => updateForm("descEn", event.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" rows={3} />
              </label>
            </div>

            <h3 className="border-b pb-3 pt-5 font-bold">{t("السيريات والمقاسات", "Packs & Sizes")}</h3>
            <label className="block text-sm font-semibold">{t("أعداد القطع في السيري", "Pack Sizes")}
              <input value={form.packs.join(", ")} onChange={event => updatePacks(event.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" placeholder="12, 16" />
              <span className="mt-1 block text-xs font-normal text-gray-400">{t("افصلي بين الأعداد بفاصلة. مثال: 12, 16, 24", "Separate values with commas. Example: 12, 16, 24")}</span>
            </label>
            <label className="block text-sm font-semibold">{t("المقاسات المتاحة", "Available Sizes")}
              <input value={form.sizes.join(", ")} onChange={event => updateSizes(event.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" placeholder="38, 40, 42, 44" />
              <span className="mt-1 block text-xs font-normal text-gray-400">{t("مثال: S, M, L, XL أو 38, 40, 42, 44", "Example: S, M, L, XL or 38, 40, 42, 44")}</span>
            </label>

            <h3 className="border-b pb-3 pt-5 font-bold">{t("الألوان والصور وتوزيع المقاسات", "Colors, Photos & Size Distribution")}</h3>
            {form.colors.map((color, index) => (
              <div key={color.id} className="space-y-4 rounded-xl border border-[#eadde2] bg-[#fdfafb] p-4">
                <div className="flex items-center justify-between"><strong>{t("اللون", "Color")} {index + 1}</strong>
                  <button type="button" onClick={() => removeColor(color.id)} className="text-sm text-red-500">{t("حذف اللون", "Remove Color")}</button>
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  <label className="text-sm">{t("اسم اللون بالعربي", "Arabic Color Name")}
                    <input value={color.nameAr} onChange={event => updateColor(color.id, "nameAr", event.target.value)} className="mt-1 w-full rounded-lg border p-2" placeholder="زهري" />
                  </label>
                  <label className="text-sm">English Color Name
                    <input value={color.nameEn} onChange={event => updateColor(color.id, "nameEn", event.target.value)} className="mt-1 w-full rounded-lg border p-2" placeholder="Pink" />
                  </label>
                  <label className="text-sm">{t("درجة اللون", "Color Shade")}
                    <input type="color" value={color.hex} onChange={event => updateColor(color.id, "hex", event.target.value)} className="mt-1 h-10 w-full rounded-lg border p-1" />
                  </label>
                </div>

                <h4 className="font-bold">{t("توزيع المقاسات لهذا اللون", "Size Distribution for this Color")}</h4>
                {form.packs.map(pack => (
                  <div key={pack} className="rounded-xl border bg-white p-4">
                    <div className="mb-3 flex items-center justify-between"><strong>{pack} {t("قطعة في السيري", "Pieces per Pack")}</strong>
                      <span className="text-xs text-[#a66b83]">{t("المجموع", "Total")}: {colorPackTotal(color, pack)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {form.sizes.map(size => (
                        <label key={size} className="text-sm"><span className="mb-1 block font-bold">{size}</span>
                          <input type="number" min="0" step="1" value={color.distribution[String(pack)]?.[size] ?? 0} onChange={event => updateDistribution(color.id, pack, size, Number(event.target.value))} className="w-full rounded-lg border p-2" />
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                <label className="block cursor-pointer rounded-xl border-2 border-dashed border-[#d9c3cd] bg-white p-5 text-center text-sm">
                  <span className="text-[#ad7188]">＋ {t("إضافة عدة صور لهذا اللون", "Upload Multiple Photos for this Color")}</span>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={event => { uploadImages(color.id, event.target.files); event.currentTarget.value = ""; }} />
                </label>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {color.images.map((image, imageIndex) => (
                    <div key={imageIndex} className="relative">
                      <img src={image} alt="" className="h-28 w-full rounded-lg bg-white object-contain" />
                      <button type="button" onClick={() => removeImage(color.id, imageIndex)} className="absolute right-1 top-1 rounded-full bg-red-600 px-2 py-1 text-xs text-white">×</button>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-400">{color.images.length} {t("صورة مضافة", "Images Added")}</p>
              </div>
            ))}
            <button type="button" onClick={addColor} className="w-full rounded-xl border-2 border-dashed border-[#c99cad] p-4 font-bold text-[#a66b83]">+ {t("إضافة لون جديد", "Add Another Color")}</button>

            <h3 className="border-b pb-3 pt-5 font-bold">{t("الأسعار", "Prices")}</h3>
            <p className="text-xs text-gray-500">{t("السعر موحد لجميع الألوان والمقاسات في الموديل.", "The price is the same for all colors and sizes in this model.")}</p>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="text-sm font-semibold">{t("سعر الجملة للسيري", "Wholesale Pack Price")}
                <input value={form.wholesale} onChange={event => updateForm("wholesale", event.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" placeholder="50 د.أ" />
              </label>
              <label className="text-sm font-semibold">{t("سعر التجزئة للسيري", "Retail Pack Price")}
                <input value={form.retail} onChange={event => updateForm("retail", event.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" placeholder="60 د.أ" />
              </label>
            </div>

            <div className="rounded-xl bg-[#f8f3f5] p-4">
              <h4 className="mb-3 font-bold">{t("مراجعة توزيع السيريات", "Pack Distribution Check")}</h4>
              {form.packs.map(pack => {
                const total = form.colors.reduce((sum, color) => sum + colorPackTotal(color, pack), 0);
                const valid = total === pack;
                return <p key={pack} className="mb-2 text-sm">{pack} {t("قطعة", "Pieces")}: {total} / {pack}
                  <span className={valid ? " text-green-700" : " text-red-600"}>{valid ? " ✓" : " — " + t("يحتاج تعديل", "Needs Adjustment")}</span>
                </p>;
              })}
            </div>

            <button type="submit" className="w-full rounded-xl bg-[#302a2b] p-4 font-bold text-white hover:bg-[#b77c91]">{editingId !== null ? t("حفظ التعديلات", "Save Changes") : t("حفظ وإضافة المنتج", "Save Product")}</button>
            {editingId !== null && <button type="button" onClick={cancelEdit} className="w-full rounded-xl border p-3">{t("إلغاء التعديل", "Cancel Editing")}</button>}
          </form>

          <div className="mt-10">
            <h3 className="mb-4 text-xl font-bold">{t("المنتجات الحالية", "Current Products")} ({products.length})</h3>
            {products.map(product => (
              <div key={product.id} className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4">
                <div><strong>{ar ? product.nameAr : product.nameEn}</strong><p className="text-xs text-gray-400">{product.code} · {product.colors.length} {t("ألوان", "Colors")}</p></div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => editProduct(product)} className="rounded-lg bg-[#f5edf0] px-4 py-2 text-sm text-[#a15d78]">{t("تعديل", "Edit")}</button>
                  <button type="button" onClick={() => deleteProduct(product.id)} className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{t("حذف", "Delete")}</button>
                </div>
              </div>
            ))}
            {products.length === 0 && <p className="rounded-xl border bg-white p-6 text-center text-gray-400">{t("لم تتم إضافة منتجات بعد", "No products added yet")}</p>}
          </div>
        </section>
      ) : (
        <section className="mx-auto max-w-7xl px-5 py-12">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div><h2 className="text-2xl font-bold">{t("تشكيلتنا", "Our Collection")}</h2><p className="mt-2 text-sm text-gray-500">{t("تصفح موديلاتنا المتوفرة", "Explore Our Available Styles")}</p></div>
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder={t("ابحث بالاسم أو الكود...", "Search by name or code...")} className="rounded-xl border bg-white p-3" />
          </div>
          <div className="mb-8 flex flex-wrap gap-2">
            <button onClick={() => setCategory("all")} className={"rounded-full px-4 py-2 text-sm " + (category === "all" ? "bg-[#302a2b] text-white" : "border bg-white")}>{t("الكل", "All")}</button>
            {categories.map(item => <button key={item.id} onClick={() => setCategory(item.id)} className={"rounded-full px-4 py-2 text-sm " + (category === item.id ? "bg-[#302a2b] text-white" : "border bg-white")}>{ar ? item.ar : item.en}</button>)}
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map(product => {
              const colorIndex = activeColor[product.id] ?? 0;
              const color = product.colors[colorIndex] ?? product.colors[0];
              const imageKey = String(product.id) + "-" + String(color?.id ?? "");
              const imageIndex = activeImage[imageKey] ?? 0;
              const pack = activePack[product.id] ?? product.packs[0] ?? 0;
              return (
                <article key={product.id} className="overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:shadow-lg">
                  <div className="relative flex h-72 items-center justify-center bg-[#f3eeed]">
                    {color?.images.length ? <>
                      <img src={color.images[imageIndex % color.images.length]} alt={ar ? product.nameAr : product.nameEn} className="h-full w-full object-contain" />
                      {color.images.length > 1 && <>
                        <button onClick={() => setActiveImage(current => ({ ...current, [imageKey]: (imageIndex - 1 + color.images.length) % color.images.length }))} className="absolute left-2 rounded-full bg-white/90 px-3 py-2">‹</button>
                        <button onClick={() => setActiveImage(current => ({ ...current, [imageKey]: (imageIndex + 1) % color.images.length }))} className="absolute right-2 rounded-full bg-white/90 px-3 py-2">›</button>
                        <span className="absolute bottom-2 rounded-full bg-white/90 px-3 py-1 text-xs">{imageIndex + 1} / {color.images.length}</span>
                      </>}
                    </> : <span className="text-sm text-gray-400">{t("لا توجد صورة لهذا اللون", "No photo for this color")}</span>}
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-gray-400">CODE: {product.code}</p>
                    <h3 className="mt-2 text-lg font-bold">{ar ? product.nameAr : product.nameEn}</h3>
                    <p className="mt-1 text-sm text-gray-500">{ar ? product.descAr : product.descEn}</p>
                    <p className="mb-2 mt-5 text-sm font-bold">{t("عرض صور اللون", "View Color")}</p>
                    <div className="flex flex-wrap gap-3">
                      {product.colors.map((item, index) => <button key={item.id} onClick={() => setActiveColor(current => ({ ...current, [product.id]: index }))} className={"flex items-center gap-2 rounded-full border px-3 py-2 text-xs " + (index === colorIndex ? "border-[#a66b83] bg-[#fbf3f6]" : "")}><span className="h-4 w-4 rounded-full border" style={{ backgroundColor: item.hex }} />{ar ? item.nameAr : item.nameEn}</button>)}
                    </div>
                    <div className="mt-5">
                      <p className="mb-2 text-sm font-bold">{t("اختر السيري", "Choose Pack")}</p>
                      <div className="flex flex-wrap gap-2">{product.packs.map(number => <button key={number} onClick={() => setActivePack(current => ({ ...current, [product.id]: number }))} className={"rounded-lg border px-3 py-2 text-xs " + (pack === number ? "border-[#a66b83] bg-[#fbf3f6]" : "")}>{number} {t("قطعة", "Pieces")}</button>)}</div>
                    </div>
                    <div className="mt-5 rounded-xl bg-[#faf8f6] p-3">
                      <p className="mb-2 text-sm font-bold">{t("توزيع السيري كاملاً", "Full Pack Distribution")}</p>
                      {product.colors.map(item => <div key={item.id} className="mb-2 text-xs"><strong>{ar ? item.nameAr : item.nameEn}</strong>: {product.sizes.map(size => size + " × " + (item.distribution[String(pack)]?.[size] ?? 0)).join(" · ")} ({colorPackTotal(item, pack)})</div>)}
                      <p className="mt-2 border-t pt-2 text-xs text-gray-500">{t("إجمالي القطع", "Total Pieces")}: {packTotal(product, pack)} / {pack}</p>
                    </div>
                    <div className="mt-5 space-y-2 border-t pt-4 text-sm">
                      <p>{t("سعر الجملة للسيري", "Wholesale Pack Price")}: <strong className="text-[#a66b83]">{product.wholesale || t("حسب الطلب", "On Request")}</strong></p>
                      <p>{t("سعر التجزئة للسيري", "Retail Pack Price")}: {product.retail || t("حسب الطلب", "On Request")}</p>
                    </div>
                    <button onClick={() => orderProduct(product, pack)} className="mt-5 w-full rounded-xl bg-[#26764d] py-3 text-sm font-bold text-white">{t("اطلب السيري عبر واتساب", "Order Pack via WhatsApp")}</button>
                  </div>
                </article>
              );
            })}
          </div>
          {filteredProducts.length === 0 && <p className="py-16 text-center text-gray-400">{t("لا توجد منتجات مطابقة", "No Matching Products")}</p>}
        </section>
      )}

      <footer className="bg-[#302a2b] px-5 py-10 text-center text-white">
        <h2 className="text-xl font-bold">{brandName}</h2>
        <p className="mt-3 text-sm text-gray-300">{t("كتالوج الملابس بالجملة", "Wholesale Clothing Catalog")}</p>
        <p className="mt-5 text-xs text-gray-400">© {new Date().getFullYear()} {brandName}</p>
      </footer>
    </main>
  );
}

