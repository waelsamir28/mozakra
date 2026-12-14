"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Printer, Play, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { useApp, egp, relTime, dateAr } from "@/lib/store";
import { Band, Badge, Modal, Spinner, Empty, StatusPill, Field } from "@/components/ui";
import { calcPrice, computeSheets, BINDING_LABELS, MODE_LABELS, PRINT_STATUS, type PricingConfig } from "@/lib/pricing";

const label = (s: string) => PRINT_STATUS.find((x) => x.key === s)?.label ?? s;
const tone = (s: string) => PRINT_STATUS.find((x) => x.key === s)?.tone ?? "slate";

export default function PrintingPage() {
  const { data, loading, action, refresh, toast } = useApp();
  const [creating, setCreating] = useState(false);

  const pricing: PricingConfig | undefined = data?.pricing;

  if (loading) return <Spinner label="جارٍ تحميل مركز الطباعة…" />;

  const ops = data?.ops ?? [];

  return (
    <div className="pb-10 grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-4">
      {/* browser printing */}
      <div className="flex flex-col gap-4">
        <section className="card overflow-hidden">
          <Band idx="٠٥" title="الطباعة عبر المتصفح" sub="BROWSER PRINTING" />
          <div className="p-4 flex flex-col gap-3">
            <div className="p-3 rounded-[3px] text-[12px] leading-relaxed" style={{ background: "var(--card-2)", border: "1px solid var(--line)" }}>
              <p className="font-bold flex items-center gap-2"><Printer size={15} /> افتح ملف PDF في عارض المتصفح للطباعة</p>
              <p className="mt-1" style={{ color: "var(--muted)" }}>اختر الطابعة وخيارات الوجهين من نافذة الطباعة التي يوفرها نظام التشغيل. لا تستطيع صفحة الويب تعداد الطابعات أو تشغيل الطباعة بصمت.</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["محضّر", "prepared"],
                  ["فُتح PDF", "opened"],
                  ["مؤكَّد", "confirmed"],
                  ["مكتمل", "completed"],
                ] as [string, string][]
              ).map(([l, k]) => (
                <div key={k} className="p-2 text-center" style={{ border: "1px solid var(--line)", borderRadius: 3 }}>
                  <div className="stamp">{l}</div>
                  <div className="mono text-[11px] mt-0.5" style={{ color: "var(--muted)" }}>{k}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="card overflow-hidden">
          <Band idx="A" title="تحضير عملية طباعة" sub="NEW PRINT OPERATION">
            <button className="btn btn-primary btn-sm" onClick={() => setCreating(true)}>
              <Printer size={13} /> عملية جديدة
            </button>
          </Band>
          <div className="p-4 text-[12.5px] leading-relaxed" style={{ color: "var(--muted)" }}>
            اختر كتاباً أو جزءاً، تُحسب التكلفة، ثم افتح ملف PDF واطبعه من عارض المتصفح.
          </div>
        </section>
      </div>

      {/* operations ledger */}
      <section className="card overflow-hidden self-start">
        <Band idx="٠٦" title="سجل عمليات الطباعة" sub={`PRINTING OPERATIONS · ${ops.length}`}>
          <Badge tone="amber">{ops.filter((o: any) => o.status === "opened").length} مفتوحة</Badge>
          <Badge tone="green">{ops.filter((o: any) => o.status === "completed").length} مكتملة</Badge>
        </Band>

        {ops.length ? (
          <div className="scroll" style={{ maxHeight: "66vh" }}>
            <table className="ledger">
              <thead>
                <tr>
                  <th>العملية</th>
                  <th>صفحات</th>
                  <th>أوراق</th>
                  <th>الوضع</th>
                  <th>التجليد</th>
                  <th>التكلفة</th>
                  <th>الحالة</th>
                  <th>التاريخ</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {ops.map((o: any) => (
                  <tr key={o.id}>
                    <td className="font-semibold max-w-[220px]">
                      <span className="truncate block">{o.label}</span>
                      {o.printer ? <span className="stamp">{o.printer}</span> : null}
                    </td>
                    <td className="mono">{o.pages}</td>
                    <td className="mono" style={{ color: "var(--primary)" }}>{o.sheets}</td>
                    <td className="text-[12px]">{MODE_LABELS[o.mode as "bw" | "color"]}</td>
                    <td className="text-[12px]">{BINDING_LABELS[o.binding] ?? o.binding}</td>
                    <td className="mono font-bold">{egp(Number(o.cost))}</td>
                    <td><StatusPill tone={tone(o.status)}>{label(o.status)}</StatusPill></td>
                    <td className="stamp">{relTime(o.createdAt)}</td>
                    <td>
                      <div className="flex gap-1 flex-wrap">
                        <button
                          className="btn btn-ghost btn-sm"
                          title="فتح PDF في عارض المتصفح"
                          onClick={async () => {
                            const book = (data?.books ?? []).find((b: any) => b.id === o.bookId);
                            if (!book?.filePath) {
                              toast("لا يوجد ملف PDF محفوظ لهذه العملية", "err");
                              return;
                            }
                            const pdfWindow = window.open(`/api/file/${encodeURIComponent(book.filePath)}`, "_blank");
                            if (!pdfWindow) {
                              toast("منع المتصفح فتح الملف — اسمح بالنوافذ المنبثقة ثم أعد المحاولة", "err");
                              return;
                            }
                            pdfWindow.opener = null;
                            await action({ action: "updateOp", id: o.id, status: "opened", notes: "فُتح ملف PDF في عارض المتصفح — بانتظار تأكيد الطباعة" });
                            await refresh();
                            toast("فُتح ملف PDF — أكّد تسجيل الطباعة بعد تنفيذها", "info");
                          }}
                        >
                          <ExternalLink size={13} />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          title="تأكيد الطباعة"
                          onClick={async () => {
                            await action({ action: "updateOp", id: o.id, status: "confirmed" });
                            await refresh();
                            toast("تم تسجيل تأكيد الطباعة", "ok");
                          }}
                        >
                          <Play size={13} />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          title="إنهاء العملية"
                          onClick={async () => {
                            await action({ action: "updateOp", id: o.id, status: "completed" });
                            await refresh();
                            toast("اكتملت العملية وزُاد عداد طباعة الكتاب", "ok");
                          }}
                        >
                          <CheckCircle2 size={13} />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          title="إلغاء"
                          onClick={async () => {
                            await action({ action: "updateOp", id: o.id, status: "cancelled" });
                            await refresh();
                          }}
                        >
                          <XCircle size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4">
            <Empty title="لا توجد عمليات طباعة" hint="حضّر أول عملية من الزر «عملية جديدة»" />
          </div>
        )}

        <div className="px-4 py-3 flex items-center gap-2 flex-wrap" style={{ borderTop: "1px solid var(--line)", background: "var(--card-2)" }}>
          <AlertTriangle size={14} style={{ color: "var(--accent)" }} />
          <span className="text-[12px]" style={{ color: "var(--muted)" }}>
            التكلفة محسوبة لحظياً من محرك التسعير وتُحفظ مع العملية حتى لو تغيّرت الأسعار لاحقاً.
          </span>
        </div>
      </section>

      <NewOpModal open={creating} onClose={() => setCreating(false)} data={data} pricing={pricing} />
    </div>
  );
}

function NewOpModal({ open, onClose, data, pricing }: any) {
  const { action, refresh, toast } = useApp();
  const [bookId, setBookId] = useState(0);
  const [partId, setPartId] = useState(0);
  const [mode, setMode] = useState<"bw" | "color">("bw");
  const [duplex, setDuplex] = useState(true);
  const [binding, setBinding] = useState("small");
  const [pages, setPages] = useState(1);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  const books = data?.books ?? [];
  const book = books.find((b: any) => b.id === bookId);
  const part = book?.parts?.find((p: any) => p.id === partId);

  useEffect(() => {
    if (book) {
      setMode(book.colorPrint ? "color" : "bw");
      setPages(part ? part.pageCount : book.pageCount ?? 1);
      if (part) setBinding(part.binding);
    }
  }, [bookId, partId]); // eslint-disable-line react-hooks/exhaustive-deps

  const calc = useMemo(
    () => calcPrice({ pages, mode, duplex, bindingKey: binding, config: pricing }),
    [pages, mode, duplex, binding, pricing],
  );

  const submit = async () => {
    if (!book) return toast("اختر كتاباً أولاً", "err");
    setBusy(true);
    try {
      await action({
        action: "createOp",
        bookId: book.id,
        partId: part?.id ?? null,
        label: part ? `${book.title} — ${part.name}` : book.title,
        pages,
        mode,
        duplex,
        binding,
        notes: notes || null,
      });
      await refresh();
      toast("تم تحضير العملية — الحالة: محضّر", "ok");
      onClose();
    } catch (e) {
      toast(e instanceof Error ? e.message : "فشل التحضير", "err");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="عملية طباعة جديدة"
      sub="PRINT OPERATION · التكلفة تُحسب قبل التحضير"
      footer={
        <>
          <span className="stamp">SHEETS = {calc.sheets}</span>
          <button className="btn ms-auto" onClick={onClose}>إلغاء</button>
          <button className="btn btn-primary" onClick={submit} disabled={busy || !book}>
            {busy ? "جارٍ التحضير…" : "تحضير العملية"}
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="الكتاب" latin="BOOK" className="sm:col-span-2">
          <select
            className="field"
            value={bookId}
            onChange={(e) => {
              setBookId(Number(e.target.value));
              setPartId(0);
            }}
          >
            <option value={0}>— اختر كتاباً —</option>
            {books.map((b: any) => (
              <option key={b.id} value={b.id}>{b.title}</option>
            ))}
          </select>
        </Field>

        <Field label="الجزء (اختياري)" latin="PART">
          <select className="field" value={partId} onChange={(e) => setPartId(Number(e.target.value))}>
            <option value={0}>الكتاب كاملاً</option>
            {(book?.parts ?? []).map((p: any) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </Field>
        <Field label="عدد الصفحات" latin="PAGES">
          <input className="field mono" type="number" min={1} value={pages} onChange={(e) => setPages(Math.max(1, Number(e.target.value)))} />
        </Field>
        <Field label="وضع الطباعة" latin="MODE">
          <select className="field" value={mode} onChange={(e) => setMode(e.target.value as any)}>
            <option value="bw">أبيض وأسود</option>
            <option value="color">ملوّن</option>
          </select>
        </Field>
        <Field label="التجليد" latin="BINDING">
          <select className="field" value={binding} onChange={(e) => setBinding(e.target.value)}>
            {["small", "medium", "large"].map((k) => (
              <option key={k} value={k}>{BINDING_LABELS[k]}</option>
            ))}
          </select>
        </Field>
        <label className="flex items-center gap-2 text-[13px] font-semibold cursor-pointer">
          <input type="checkbox" checked={duplex} onChange={(e) => setDuplex(e.target.checked)} style={{ accentColor: "var(--primary)", width: 15, height: 15 }} />
          طباعة على الوجهين
        </label>
        <Field label="ملاحظات" latin="NOTES">
          <input className="field" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="اختياري" />
        </Field>
      </div>

      <div className="mt-4 p-3 rounded-[3px]" style={{ background: "var(--card-2)", border: "1px solid var(--line)" }}>
        <div className="stamp mb-1.5">ESTIMATE · تقدير التكلفة</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <div className="mono text-[18px] font-extrabold" style={{ color: "var(--primary)" }}>{calc.sheets}</div>
            <div className="stamp">أوراق مادية</div>
          </div>
          <div>
            <div className="mono text-[18px] font-extrabold">{egp(calc.printCost)}</div>
            <div className="stamp">طباعة ({calc.rate} ج/صفحة)</div>
          </div>
          <div>
            <div className="mono text-[18px] font-extrabold">{egp(calc.bindingCost)}</div>
            <div className="stamp">{calc.bindingLabel}</div>
          </div>
          <div>
            <div className="mono text-[18px] font-extrabold" style={{ color: "var(--accent)" }}>{egp(calc.total)}</div>
            <div className="stamp">الإجمالي</div>
          </div>
        </div>
        <p className="text-[11.5px] mt-2" style={{ color: "var(--muted)" }}>
          {pages} صفحة {duplex ? "على الوجهين" : "وجه واحد"} ≈ {calc.sheets} ورقة — لا تُخلط بين عدد الصفحات وعدد الأوراق.
        </p>
      </div>
    </Modal>
  );
}
