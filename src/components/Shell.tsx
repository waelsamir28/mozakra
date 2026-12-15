"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  FileStack,
  ShoppingCart,
  Printer,
  Boxes,
  BarChart3,
  Settings as Cog,
  Square,
  X,
  ZoomIn,
  ZoomOut,
  PanelRightClose,
  PanelRightOpen,
  Moon,
  Sun,
  Trash2,
  MinusCircle,
  PlusCircle,
  ExternalLink,
  Phone,
  ChevronLeft,
} from "lucide-react";
import { useApp, egp, type BasketItem } from "@/lib/store";
import { Toasts, Badge } from "@/components/ui";
import { calcPrice } from "@/lib/pricing";

const NAV = [
  { href: "/", label: "لوحة التحكم", latin: "DASHBOARD", icon: LayoutDashboard },
  { href: "/books", label: "إدارة الكتب", latin: "LIBRARY", icon: BookOpen },
  { href: "/pdf", label: "استوديو PDF", latin: "PDF STUDIO", icon: FileStack },
  { href: "/orders", label: "الطلبات والمبيعات", latin: "ORDERS", icon: ShoppingCart },
  { href: "/printing", label: "مركز الطباعة", latin: "PRINT DESK", icon: Printer },
  { href: "/inventory", label: "المخزون والمواد", latin: "INVENTORY", icon: Boxes },
  { href: "/reports", label: "التقارير", latin: "REPORTS", icon: BarChart3 },
  { href: "/settings", label: "الإعدادات والنسخ", latin: "SETTINGS", icon: Cog },
];

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme, data, basket, basketOpen, setBasketOpen, toasts, loading } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    document.documentElement.style.zoom = `${zoom}%`;
  }, [zoom]);

  // Global shortcuts — Ctrl+O import, Ctrl+F search, Ctrl+P printing, Esc handled by modals
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "o") {
        e.preventDefault();
        router.push("/pdf?import=1");
      } else if (mod && e.key.toLowerCase() === "p") {
        e.preventDefault();
        router.push("/printing");
      } else if (mod && e.key.toLowerCase() === "f") {
        e.preventDefault();
        const el = document.querySelector<HTMLInputElement>("[data-global-search]");
        if (el) {
          el.focus();
          el.select();
        } else {
          router.push("/books");
        }
      } else if (e.key === "Escape") {
        if (basketOpen) setBasketOpen(false);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [router, basketOpen, setBasketOpen]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen().catch(() => {});
  };

  const basketCount = basket.reduce((a, i) => a + i.qty, 0);

  return (
    <div className="h-screen flex flex-col" style={{ background: "var(--bg)" }}>
      {/* ── custom title bar ─────────────────────────────── */}
      <header
        className="flex items-center gap-3 px-3 h-[34px] shrink-0 select-none"
        style={{ background: "var(--sidebar)", borderBlockEnd: "1px solid rgba(255,255,255,.08)" }}
      >
        <Logo size={18} />
        <span className="text-[12px] font-extrabold tracking-wide" style={{ color: "#fff" }}>
          ALG-BOOKS
        </span>
        <span className="stamp" style={{ color: "rgba(203,213,225,.75)" }}>
          — {data?.library?.name ?? "نظام إدارة المكتبة والمطبعة"}
        </span>
        <div className="ms-auto flex items-center">
          <button className="titlebtn" onClick={() => setZoom((z) => Math.max(80, z - 5))} title="تصغير عرض الصفحة" aria-label="تصغير عرض الصفحة">
            <ZoomOut size={14} />
          </button>
          <span className="mono text-[10px] px-1" style={{ color: "rgba(203,213,225,.8)" }}>{zoom}%</span>
          <button className="titlebtn" onClick={() => setZoom((z) => Math.min(125, z + 5))} title="تكبير عرض الصفحة" aria-label="تكبير عرض الصفحة">
            <ZoomIn size={14} />
          </button>
          <button className="titlebtn" onClick={toggleFullscreen} title="تكبير / استعادة">
            <Square size={11} />
          </button>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        {/* ── sidebar (right in RTL) ─────────────────────── */}
        <nav
          className="shrink-0 flex flex-col transition-[width] duration-200"
          style={{
            width: collapsed ? 62 : 236,
            background: "var(--sidebar)",
            borderInlineEnd: "1px solid rgba(255,255,255,.07)",
          }}
        >
          <div className="px-3 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,.08)" }}>
            {!collapsed ? (
              <div className="flex items-center gap-2">
                <span className="stamp" style={{ color: "#93c5fd" }}>MENU</span>
                <button className="ms-auto titlebtn" onClick={() => setCollapsed(true)} title="طيّ الشريط">
                  <PanelRightClose size={13} />
                </button>
              </div>
            ) : (
              <button className="titlebtn mx-auto" onClick={() => setCollapsed(false)} title="توسيع الشريط">
                <PanelRightOpen size={13} />
              </button>
            )}
          </div>

          <div className="flex-1 scroll py-2">
            {NAV.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className="relative flex items-center gap-3 px-3 py-2.5 mx-2 rounded-[3px] transition-colors"
                  style={{
                    background: active ? "rgba(59,130,246,.22)" : "transparent",
                    color: active ? "#fff" : "rgba(203,213,225,.82)",
                  }}
                >
                  {active ? (
                    <motion.span
                      layoutId="nav-rail"
                      className="absolute inset-y-1 -start-2 w-[3px] rounded"
                      style={{ background: "var(--accent)" }}
                      transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                    />
                  ) : null}
                  <Icon size={17} style={{ color: active ? "var(--accent)" : undefined }} className="shrink-0" />
                  {!collapsed ? (
                    <span className="min-w-0">
                      <span className="block text-[13.5px] font-bold truncate">{item.label}</span>
                      <span className="block stamp" style={{ color: "rgba(148,163,184,.8)" }}>{item.latin}</span>
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>

          <div className="p-2" style={{ borderTop: "1px solid rgba(255,255,255,.08)" }}>
            <button
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[3px] text-[13px] font-bold transition-colors"
              style={{ color: "rgba(203,213,225,.85)", background: "rgba(255,255,255,.04)" }}
              onClick={toggleTheme}
              title="تبديل المظهر"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              {!collapsed && <span>{theme === "dark" ? "المظهر الفاتح" : "المظهر الداكن"}</span>}
            </button>
            {!collapsed && (data?.library?.phone || data?.library?.developer) ? (
              <div className="mt-2 px-2 pb-1">
                <div className="stamp" style={{ color: "rgba(148,163,184,.7)" }}>SUPPORT</div>
                {data?.library?.phone ? (
                  <a
                    href={`tel:${data.library.phone}`}
                    className="mono text-[12px] font-semibold flex items-center gap-1.5 mt-1 hover:underline"
                    style={{ color: "var(--accent)" }}
                  >
                    <Phone size={12} /> {data.library.phone}
                  </a>
                ) : null}
                <div className="text-[11px] mt-0.5" style={{ color: "rgba(148,163,184,.75)" }}>
                  {data?.library?.developer}
                </div>
              </div>
            ) : null}
          </div>
        </nav>

        {/* ── content ────────────────────────────────────── */}
        <main className="flex-1 min-w-0 flex flex-col">
          <div className="flex-1 min-h-0 scroll">{children}</div>

          {/* ── status bar ───────────────────────────────── */}
          <footer
            className="shrink-0 h-[26px] flex items-center gap-4 px-4 text-[11px]"
            style={{ background: "var(--card)", borderTop: "1px solid var(--line)", color: "var(--muted)" }}
          >
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--green)" }} />
              متصل بقاعدة البيانات
            </span>
            <span className="mono hidden sm:inline">كتب {data?.stats?.totalBooks ?? 0} · أجزاء {data?.stats?.totalParts ?? 0} · طلبات {data?.stats?.pendingOrders ?? 0} معلّقة</span>
            <span className="ms-auto hidden md:flex items-center gap-3">
              <span className="stamp">CTRL+O استيراد · CTRL+F بحث · CTRL+P طباعة</span>
              <span className="mono">v1.0</span>
            </span>
          </footer>
        </main>
      </div>

      {/* ── basket rail (left edge) ───────────────────────── */}
      <AnimatePresence>
        {basketOpen ? (
          <>
            <motion.div
              className="fixed inset-0 z-40"
              style={{ background: "rgba(2,6,23,.6)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBasketOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[min(430px,94vw)] flex flex-col"
              style={{ background: "var(--card)", borderInlineStart: "1px solid var(--line)", boxShadow: "var(--shadow)" }}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <BasketPanel onClose={() => setBasketOpen(false)} />
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      {/* floating basket button */}
      {!basketOpen ? (
        <button
          onClick={() => setBasketOpen(true)}
          className="fixed left-3 bottom-9 z-30 flex items-center gap-2 px-3.5 py-2.5 rounded-[3px] font-extrabold text-[13px] text-white"
          style={{ background: "var(--primary-strong)", boxShadow: "var(--shadow)" }}
        >
          <ShoppingCart size={16} />
          الكتيّب
          <span className="mono px-1.5 rounded-[2px] text-[12px]" style={{ background: "var(--accent)", color: "#111827" }}>
            {basketCount}
          </span>
        </button>
      ) : null}

      <Toasts />

      {loading ? (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center px-6" style={{ background: "radial-gradient(ellipse at 50% 35%, #1e3a65 0%, #101827 62%, #0b1220 100%)" }} role="status" aria-live="polite">
          <div className="flex flex-col items-center animate-[rise_.5s_ease-out_both]">
            <div className="relative grid place-items-center rounded-2xl p-5" style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(148,163,184,.2)", boxShadow: "0 25px 80px rgba(0,0,0,.35)" }}>
              <span className="absolute inset-0 rounded-2xl animate-ping opacity-10" style={{ background: "var(--primary)" }} />
              <Logo size={74} />
            </div>
            <p className="mt-6 text-[22px] font-black tracking-wide text-white">ALG-BOOKS</p>
            <p className="mt-1 text-[13px]" style={{ color: "#b8c5da" }}>نظام إدارة المكتبة والمطبعة</p>
            <div className="mt-8 w-[min(320px,75vw)]">
              <div className="flex justify-between mb-2 text-[11px]" style={{ color: "#b8c5da" }}>
                <span>جارٍ تجهيز مساحة العمل…</span>                <span className="mono">…</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full" style={{ background: "rgba(255,255,255,.12)" }}>
                <div className="splash-progress h-full rounded-full" style={{ background: "linear-gradient(90deg, #3b82f6, #f59e0b)", boxShadow: "0 0 18px rgba(59,130,246,.55)" }} />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <style>{`
        .titlebtn {
          display:inline-flex; align-items:center; justify-content:center;
          width:30px; height:26px; color: rgba(203,213,225,.85);
          background: transparent; border:0; cursor:pointer; border-radius:3px;
          transition: background .15s ease, color .15s ease;
        }
        .titlebtn:hover { background: rgba(255,255,255,.12); color:#fff; }
      `}</style>
    </div>
  );
}

/* ── vector logo: open book with pages emerging ─────────────── */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-label="ALG-BOOKS">
      <defs>
        <linearGradient id="alg-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      {/* emerging pages */}
      <path d="M32 6 L44 12 L32 18 L20 12 Z" fill="#F59E0B" opacity=".95" />
      <path d="M14 14 L32 8 L32 16 L14 22 Z" fill="#F59E0B" opacity=".55" />
      <path d="M50 14 L32 8 L32 16 L50 22 Z" fill="#F59E0B" opacity=".75" />
      {/* open book */}
      <path
        d="M6 26c8-4 16-4 26 2v28c-10-6-18-6-26-2V26Z"
        fill="url(#alg-blue)"
      />
      <path
        d="M58 26c-8-4-16-4-26 2v28c10-6 18-6 26-2V26Z"
        fill="url(#alg-blue)"
        opacity=".82"
      />
      <path d="M32 28v28" stroke="#0B1220" strokeWidth="2.4" />
      <path d="M11 33c5-2 10-2 15 1M11 40c5-2 10-2 15 1" stroke="#BFDBFE" strokeWidth="2" strokeLinecap="round" />
      <path d="M53 33c-5-2-10-2-15 1M53 40c-5-2-10-2-15 1" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* ── basket panel ───────────────────────────────────────────── */
function BasketPanel({ onClose }: { onClose: () => void }) {
  const { basket, updateBasket, removeFromBasket, clearBasket, action, refresh, toast, data } = useApp();
  const [discountPct, setDiscountPct] = useState(0);
  const [status, setStatus] = useState("new");
  const [saving, setSaving] = useState(false);

  const subtotal = basket.reduce((a, i) => a + i.lineTotal, 0);
  const discount = Math.round((subtotal * discountPct) / 100);
  const total = subtotal - discount;
  const sheets = basket.reduce((a, i) => a + i.sheets * i.qty, 0);

  const toggleCover = (item: BasketItem) => {
    const staple = !item.staple;
    const price = calcPrice({
      pages: item.pages,
      mode: item.mode,
      duplex: item.duplex,
      bindingKey: item.binding,
      plastic: item.plastic,
      cardboard: item.cardboard,
      staple,
      config: data?.pricing,
    });
    updateBasket(item.key, { staple, unitPrice: price.total, lineTotal: price.total * item.qty });
  };

  const save = async (finalStatus: string) => {
    if (!basket.length) return toast("الكيتيب فارغ", "err");
    setSaving(true);
    try {
      const order = await action({
        action: "createOrder",
        discountPct,
        status: finalStatus,
        items: basket.map((i) => ({
          bookId: i.bookId,
          partId: i.partId,
          label: i.label,
          subject: i.subject,
          qty: i.qty,
          sheets: i.sheets,
          mode: i.mode,
          binding: i.binding,
          unitPrice: i.unitPrice,
          lineTotal: i.lineTotal,
        })),
      });
      await refresh();
      toast(`تم حفظ الطلب ${order.orderNo}`, "ok");
      clearBasket();
      setDiscountPct(0);
      setStatus("new");
      onClose();
    } catch (e) {
      toast(e instanceof Error ? e.message : "فشل الحفظ", "err");
    } finally {
      setSaving(false);
    }
  };

  const openForPrinting = () => {
    const bookId = basket.find((item) => item.bookId)?.bookId;
    const book = data?.books?.find((item: any) => item.id === bookId);
    if (!book?.filePath) {
      toast("لا يوجد ملف PDF محفوظ لهذه البنود — افتح الملف من استوديو PDF أولاً", "info");
      return;
    }
    const pdfWindow = window.open(`/api/file/${encodeURIComponent(book.filePath)}`, "_blank");
    if (!pdfWindow) toast("منع المتصفح فتح الملف — اسمح بالنوافذ المنبثقة ثم أعد المحاولة", "err");
    else {
      pdfWindow.opener = null;
      toast("استخدم زر الطباعة في عارض PDF لاختيار الطابعة من النظام", "info");
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 px-4 py-3.5" style={{ borderBottom: "1px solid var(--line)", background: "var(--card-2)" }}>
        <div>
          <div className="stamp">JOB TICKET · كتيّب الطالب</div>
          <h3 className="text-[15px] font-extrabold mt-0.5">طلبية الطباعة</h3>
        </div>
        <button className="btn btn-ghost ms-auto" onClick={onClose} aria-label="إغلاق الكتيّب">
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 scroll px-4 py-3">
        {!basket.length ? (
          <div className="text-center py-14">
            <div className="perf h-8 mx-8 mb-5" />
            <p className="text-[14px] font-extrabold">الكيتيب فارغ</p>
            <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>
              أضف أجزاء الكتب من صفحة الكتب أو استوديو PDF لتبدأ الطلبية.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {basket.map((item) => (
              <div key={item.key} className="ticket p-3" style={{ paddingInlineStart: 14 }}>
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-extrabold leading-snug">{item.label}</p>
                    <p className="text-[11.5px] mt-0.5" style={{ color: "var(--muted)" }}>
                      {item.subject ?? ""}
                    </p>
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={() => removeFromBasket(item.key)} title="إزالة">
                    <Trash2 size={13} />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <Badge tone="blue">{item.mode === "bw" ? "أبيض وأسود" : "ملوّن"}</Badge>
                  <Badge>{item.duplex ? "وجهان" : "وجه واحد"}</Badge>
                  <Badge tone="amber">{item.sheets} ورقة</Badge>
                  <Badge>{item.binding === "small" ? "تجليد صغير" : item.binding === "medium" ? "تجليد وسط" : "تجليد كبير"}</Badge>
                  <label className="badge cursor-pointer">
                    <input type="checkbox" checked={item.staple} onChange={() => toggleCover(item)} style={{ accentColor: "var(--primary)" }} />
                    غلاف + تدبيس
                  </label>
                </div>

                <div className="flex items-center gap-2 mt-2.5">
                  <div className="flex items-center gap-1" style={{ border: "1px solid var(--line)", borderRadius: 3 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => {
                      const qty = Math.max(1, item.qty - 1);
                      updateBasket(item.key, { qty, lineTotal: item.unitPrice * qty });
                    }} aria-label="إنقاص">
                      <MinusCircle size={13} />
                    </button>
                    <span className="mono text-[13px] w-6 text-center font-bold">{item.qty}</span>
                    <button className="btn btn-ghost btn-sm" onClick={() => {
                      const qty = item.qty + 1;
                      updateBasket(item.key, { qty, lineTotal: item.unitPrice * qty });
                    }} aria-label="زيادة">
                      <PlusCircle size={13} />
                    </button>
                  </div>
                  <div className="ms-auto text-end">
                    <div className="mono text-[13.5px] font-extrabold">{egp(item.lineTotal)}</div>
                    <div className="stamp">UNIT {egp(item.unitPrice)} EGP</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="px-4 py-3.5 flex flex-col gap-2.5" style={{ borderTop: "1px solid var(--line)", background: "var(--card-2)" }}>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="lbl">خصم %</label>
            <input
              className="field mono"
              type="number"
              min={0}
              max={100}
              value={discountPct}
              onChange={(e) => setDiscountPct(Math.max(0, Math.min(100, Number(e.target.value))))}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-[12.5px]">
          <span style={{ color: "var(--muted)" }}>المجموع الفرعي</span>
          <span className="mono font-bold">{egp(subtotal)} ج.م</span>
        </div>
        <div className="flex items-center justify-between text-[12.5px]">
          <span style={{ color: "var(--muted)" }}>الخصم ({discountPct}%)</span>
          <span className="mono font-bold" style={{ color: "var(--red)" }}>
            − {egp(discount)} ج.م
          </span>
        </div>
        <div className="flex items-center justify-between text-[12.5px]">
          <span style={{ color: "var(--muted)" }}>إجمالي الأوراق</span>
          <span className="mono font-bold">{sheets} ورقة</span>
        </div>
        <div className="flex items-center justify-between pt-2" style={{ borderTop: "1px dashed var(--line-strong)" }}>
          <span className="text-[13px] font-extrabold">الإجمالي المستحق</span>
          <span className="mono text-[20px] font-extrabold" style={{ color: "var(--accent)" }}>
            {egp(total)} <span className="text-[11px]">ج.م</span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <button className="btn" onClick={openForPrinting} disabled={!basket.length}>
            <ExternalLink size={14} /> فتح PDF للطباعة
          </button>
          <button className="btn" onClick={() => save("preparing")} disabled={!basket.length || saving}>
            حفظ الطلب
          </button>
          <button className="btn btn-primary col-span-2" onClick={() => save("completed")} disabled={!basket.length || saving}>
            {saving ? "جارٍ الحفظ…" : "تأكيد البيع وخصم المخزون"}
          </button>
        </div>
        <p className="text-[11px] leading-relaxed" style={{ color: "var(--muted)" }}>
          تأكيد البيع يخصم الأوراق والأغلفة من المخزون ويُنشئ سجل مبيعات بالتكلفة والربح.
        </p>
        <div className="flex items-center gap-2">
          <span className="stamp">{data?.library?.phone}</span>
          <ChevronLeft size={12} className="ms-auto" style={{ color: "var(--muted)" }} />
          <span className="stamp">ALG-BOOKS</span>
        </div>
      </div>
    </>
  );
}
