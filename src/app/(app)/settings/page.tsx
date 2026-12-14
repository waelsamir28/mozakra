"use client";

import { useEffect, useState } from "react";
import { DatabaseBackup, Download, Printer, FolderSearch, Save } from "lucide-react";
import { useApp, dateAr, relTime } from "@/lib/store";
import { Band, Spinner, Field } from "@/components/ui";
import { DEFAULT_PRICING, type PricingConfig } from "@/lib/pricing";

export default function SettingsPage() {
  const { data, loading, action, refresh, toast } = useApp();
  const [libraryOverride, setLibraryOverride] = useState<any>(null);
  const [pricingOverride, setPricingOverride] = useState<PricingConfig | null>(null);
  const [backups, setBackups] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const library = libraryOverride ?? data?.library;
  const pricing: PricingConfig = pricingOverride ?? { ...DEFAULT_PRICING, ...data?.pricing };

  const loadBackups = async () => {
    try {
      const response = await fetch("/api/backup", { cache: "no-store" });
      const json = await response.json();
      setBackups(json.backups ?? []);
    } catch {
      toast("تعذّر تحميل قائمة النسخ الاحتياطية", "err");
    }
  };

  useEffect(() => {
    let active = true;
    void fetch("/api/backup", { cache: "no-store" })
      .then((response) => response.json())
      .then((json) => { if (active) setBackups(json.backups ?? []); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  if (loading || !library) return <Spinner label="جارٍ تحميل الإعدادات…" />;

  const setPrintPrice = (value: number) => {
    setPricingOverride((p) => ({
      ...(p ?? pricing),
      rates: { bwSingle: value, bwDuplex: value, colorSingle: value, colorDuplex: value },
    }));
  };
  const setCoverPrice = (value: number) => {
    setPricingOverride((p) => ({ ...(p ?? pricing), covers: { plastic: 0, cardboard: 0, staple: value } }));
  };
  const setWirePrice = (value: number) => {
    setPricingOverride((p) => {
      const current = p ?? pricing;
      return { ...current, binding: current.binding.map((rule) => ({ ...rule, price: value })) };
    });
  };

  const save = async () => {
    setBusy(true);
    try {
      await action({ action: "saveSettings", settings: { library, pricing } });
      await refresh();
      toast("تم حفظ الإعدادات وأسعار الكتب", "ok");
    } catch (e) {
      toast(e instanceof Error ? e.message : "فشل الحفظ", "err");
    } finally {
      setBusy(false);
    }
  };

  const makeBackup = async () => {
    setBusy(true);
    try {
      const result = await action({ action: "createBackup" });
      toast(`تم إنشاء نسخة احتياطية (${Math.round((result.bytes ?? 0) / 1024)} كيلوبايت)`, "ok");
      await loadBackups();
      await refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "فشل النسخ الاحتياطي", "err");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pb-10 grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-4">
      <div className="flex flex-col gap-4">
        <section className="card overflow-hidden">
          <Band idx="٠٩" title="بيانات المكتبة" sub="LIBRARY SETTINGS" />
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="اسم المكتبة">
              <input className="field" value={library.name ?? ""} onChange={(e) => setLibraryOverride((v: any) => ({ ...(v ?? library), name: e.target.value }))} />
            </Field>
            <Field label="رقم الهاتف">
              <input className="field mono" dir="ltr" value={library.phone ?? ""} onChange={(e) => setLibraryOverride((v: any) => ({ ...(v ?? library), phone: e.target.value }))} />
            </Field>
            <Field label="العام الدراسي">
              <input className="field mono" value={library.academicYear ?? ""} onChange={(e) => setLibraryOverride((v: any) => ({ ...(v ?? library), academicYear: e.target.value }))} />
            </Field>
            <Field label="اللغة والإقليم">
              <input className="field mono" value={library.language ?? "ar-EG"} onChange={(e) => setLibraryOverride((v: any) => ({ ...(v ?? library), language: e.target.value }))} />
            </Field>
            <button className="btn btn-primary sm:col-span-2 justify-self-start" onClick={save} disabled={busy}>
              <Save size={14} /> حفظ الإعدادات
            </button>
          </div>
        </section>

        <section className="card overflow-hidden">
          <Band idx="١٠" title="إعدادات أسعار الكتب" sub="BOOK PRICING · EGP" />
          <div className="p-4">
            <p className="text-[12px] mb-4" style={{ color: "var(--muted)" }}>
              ثلاثة أسعار فقط: الطباعة تشمل الورق والطباعة معاً، ويُحسب غلاف مع تدبيس كسعر واحد. سعر التجليد السلك موحّد لجميع أحجام الكتب.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="الطباعة شامل الورق" latin="PRINT · PER PAGE">
                <input className="field mono" type="number" min={0} step="0.05" value={pricing.rates.bwDuplex} onChange={(e) => setPrintPrice(Number(e.target.value))} />
              </Field>
              <Field label="غلاف مع تدبيس" latin="COVER + STAPLING">
                <input className="field mono" type="number" min={0} step="0.5" value={pricing.covers.staple} onChange={(e) => setCoverPrice(Number(e.target.value))} />
              </Field>
              <Field label="تجليد سلك" latin="WIRE BINDING">
                <input className="field mono" type="number" min={0} step="0.5" value={pricing.binding[0]?.price ?? 0} onChange={(e) => setWirePrice(Number(e.target.value))} />
              </Field>
            </div>
            <button className="btn btn-primary mt-4" onClick={save} disabled={busy}>
              <Save size={14} /> {busy ? "جارٍ الحفظ…" : "حفظ أسعار الكتب"}
            </button>
          </div>
        </section>

        <section className="card overflow-hidden">
          <Band idx="١١" title="إمكانات الجهاز" sub="BROWSER CAPABILITIES">
            <Printer size={15} style={{ color: "var(--muted)" }} />
          </Band>
          <div className="p-4 flex flex-col gap-3 text-[12.5px] leading-relaxed">
            <div className="p-3 rounded-[3px]" style={{ background: "var(--card-2)", border: "1px solid var(--line)" }}>
              <p className="font-bold">الطباعة من المتصفح متاحة</p>
              <p style={{ color: "var(--muted)" }}>يمكن فتح ملف PDF وطباعته من عارض المتصفح، ثم اختيار طابعة متصلة من نافذة النظام. لا تسمح صفحة الويب باكتشاف الطابعات أو تشغيل الطباعة بصمت.</p>
            </div>
            <div className="p-3 rounded-[3px]" style={{ background: "var(--card-2)", border: "1px solid var(--line)" }}>
              <p className="flex items-center gap-2 font-bold"><FolderSearch size={14} /> مراقبة المجلد أثناء فتح الصفحة</p>
              <p style={{ color: "var(--muted)" }}>يدعم بعض المتصفحات اختيار مجلد وفحصه خلال بقاء صفحة الاستيراد مفتوحة. المراقبة الدائمة بالخلفية بعد إغلاق المتصفح تتطلب تطبيقاً مكتبياً.</p>
            </div>
          </div>
        </section>
      </div>

      <section className="card overflow-hidden h-fit">
        <Band idx="١٢" title="النسخ الاحتياطي" sub="BACKUP & RESTORE" />
        <div className="p-4 flex flex-col gap-3">
          <p className="text-[12px] leading-relaxed" style={{ color: "var(--muted)" }}>
            نسخة JSON متماسكة للإعدادات والكتب والأجزاء والطلبات والمخزون. إنشاء النسخة لا يحذف أو يغيّر سجلاتك.
          </p>
          <button className="btn btn-primary" onClick={makeBackup} disabled={busy}>
            <DatabaseBackup size={14} /> {busy ? "جارٍ إنشاء النسخة…" : "إنشاء نسخة احتياطية الآن"}
          </button>
          <div className="flex items-center gap-2">
            <span className="stamp">LAST RUN</span>
            <span className="text-[12px] mono">{data?.backup?.lastRun ? relTime(data.backup.lastRun) : "لم تُنشأ بعد"}</span>
          </div>
          <div className="scroll" style={{ maxHeight: 420 }}>
            {backups.length ? backups.map((backup) => (
              <div key={backup.name} className="flex items-center gap-2 py-2" style={{ borderBottom: "1px solid var(--line)" }}>
                <DatabaseBackup size={14} style={{ color: "var(--accent)" }} />
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] mono truncate" title={backup.name}>{backup.name}</p>
                  <p className="stamp">{Math.round(backup.size / 1024)} KB · {dateAr(backup.createdAt)}</p>
                </div>
                <a className="btn btn-ghost btn-sm" href={`/api/backup?name=${encodeURIComponent(backup.name)}`} title="تنزيل">
                  <Download size={13} />
                </a>
              </div>
            )) : <p className="text-[12.5px] text-center py-6" style={{ color: "var(--muted)" }}>لا توجد نسخ بعد.</p>}
          </div>
          <button className="btn" onClick={loadBackups}>تحديث القائمة</button>
        </div>
      </section>
    </div>
  );
}
