import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2, Pencil } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useKD } from "@/lib/store";
import { parseAmount, todayISO, uid, debtRemaining, debtPaid, shortDate, PICKABLE_EXPENSE, PICKABLE_INCOME } from "@/lib/kd";
import { Sheet, Field, inputCls, Chip, PrimaryBtn, GhostBtn, SegTabs, Label } from "./Base";

const AccChips = ({ value, onChange, testid }) => {
  const { data } = useKD();
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5">
      {data.accounts.map((a) => <Chip key={a.id} active={value === a.id} onClick={() => onChange(a.id)} testid={`${testid}-${a.id}`}>{a.name}</Chip>)}
    </div>
  );
};

const Toggle = ({ checked, onChange, label, hint, testid }) => (
  <div className="flex items-center gap-3 rounded-2xl bg-subtle px-4 py-3">
    <div className="flex-1"><div className="text-sm font-medium text-ink">{label}</div>{hint && <div className="text-xs text-ink3 mt-0.5">{hint}</div>}</div>
    <Switch checked={checked} onCheckedChange={onChange} data-testid={testid} />
  </div>
);

export function DebtSheet({ init, onClose }) {
  const { data, actions } = useKD();
  const [f, setF] = useState({});
  const set = (p) => setF((x) => ({ ...x, ...p }));
  const editing = init && init.id;
  useEffect(() => {
    if (init) setF({ kind: init.kind, person: init.person || "", total: init.total ? String(init.total).replace(".", ",") : "", due: init.due || "", note: init.note || "", reflect: false, accountId: data.accounts[0]?.id });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [init]);
  const save = () => {
    const total = parseAmount(f.total);
    if (!f.person?.trim()) return toast.error("Kime / kimden olduğunu yaz");
    if (total <= 0) return toast.error("Tutarı yaz");
    if (editing && total < debtPaid(init)) return toast.error("Toplam, ödenen tutardan az olamaz");
    const id = editing ? init.id : uid();
    const debt = { ...(editing ? init : { payments: [], createdAt: Date.now() }), id, kind: f.kind, person: f.person.trim(), total, due: f.due, note: f.note.trim() };
    const opening = !editing && f.reflect ? {
      id: uid(), type: f.kind === "borc" ? "income" : "expense", amount: total, accountId: f.accountId, date: todayISO(),
      category: f.kind === "borc" ? "Borç Alındı" : "Borç Verildi", note: f.person.trim(), tags: [], debtId: id, createdAt: Date.now(),
    } : null;
    actions.saveDebt(debt, opening);
    onClose();
  };
  return (
    <Sheet open={!!init} onClose={onClose} title={editing ? "Kaydı düzenle" : f.kind === "borc" ? "Yeni borç" : "Yeni alacak"} testid="debt-sheet">
      {!editing && <SegTabs value={f.kind} onChange={(kind) => set({ kind })} testid="debt-kind" items={[{ id: "borc", label: "Ben borçluyum" }, { id: "alacak", label: "Bana borçlu" }]} />}
      <div className="space-y-4 mt-4">
        <Field label={f.kind === "borc" ? "Kime borçlusun" : "Kim borçlu"}><input className={inputCls} value={f.person || ""} onChange={(e) => set({ person: e.target.value })} placeholder="Kişi ya da kurum" data-testid="debt-person-input" /></Field>
        <Field label="Toplam tutar"><input className={`${inputCls} tabular-nums`} inputMode="decimal" value={f.total || ""} onChange={(e) => set({ total: e.target.value })} placeholder="0" data-testid="debt-total-input" /></Field>
        <Field label="Vade (isteğe bağlı)"><input type="date" className={inputCls} value={f.due || ""} onChange={(e) => set({ due: e.target.value })} data-testid="debt-due-input" /></Field>
        <Field label="Not"><input className={inputCls} value={f.note || ""} onChange={(e) => set({ note: e.target.value })} placeholder="Örn. 3 taksitte ödenecek" data-testid="debt-note-input" /></Field>
        {!editing && (
          <>
            <Toggle checked={!!f.reflect} onChange={(reflect) => set({ reflect })} testid="debt-reflect-switch"
              label={f.kind === "borc" ? "Para kasama girdi" : "Para kasamdan çıktı"} hint="Açıksa tutar seçtiğin kasaya işlenir" />
            {f.reflect && <AccChips value={f.accountId} onChange={(accountId) => set({ accountId })} testid="debt-account" />}
          </>
        )}
      </div>
      <PrimaryBtn onClick={save} className="mt-6" data-testid="debt-save-btn">Kaydet</PrimaryBtn>
    </Sheet>
  );
}

export function PaymentSheet({ debt, onClose }) {
  const { data, actions, money } = useKD();
  const [f, setF] = useState({});
  const set = (p) => setF((x) => ({ ...x, ...p }));
  useEffect(() => { if (debt) setF({ amount: "", date: todayISO(), accountId: data.accounts[0]?.id, reflect: true }); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debt]);
  if (!debt) return <Sheet open={false} />;
  const rem = debtRemaining(debt);
  const save = () => {
    const amount = parseAmount(f.amount);
    if (amount <= 0) return toast.error("Tutarı yaz");
    if (amount > rem + 0.001) return toast.error(`Kalan tutar ${money(rem)}; daha fazlası girilemez`);
    actions.addPayment(debt, { ...f, amount });
    onClose();
  };
  const isBorc = debt.kind === "borc";
  return (
    <Sheet open onClose={onClose} title={isBorc ? "Ödeme yap" : "Tahsilat ekle"} testid="payment-sheet">
      <div className="rounded-2xl bg-subtle px-4 py-3 flex justify-between text-sm">
        <span className="text-ink2">{debt.person} · kalan</span>
        <span className="font-semibold tabular-nums" data-testid="payment-remaining">{money(rem)}</span>
      </div>
      <div className="space-y-4 mt-4">
        <Field label="Tutar"><input className={`${inputCls} h-14 text-xl font-semibold tabular-nums`} inputMode="decimal" value={f.amount || ""} onChange={(e) => set({ amount: e.target.value })} placeholder="0" data-testid="payment-amount-input" /></Field>
        <div className="flex gap-2">
          <Chip onClick={() => set({ amount: String(rem).replace(".", ",") })} testid="payment-full-btn">Tamamı</Chip>
          <Chip onClick={() => set({ amount: String(Math.round(rem * 50) / 100).replace(".", ",") })} testid="payment-half-btn">Yarısı</Chip>
        </div>
        <Field label="Tarih"><input type="date" className={inputCls} value={f.date || ""} onChange={(e) => set({ date: e.target.value })} data-testid="payment-date-input" /></Field>
        <Toggle checked={!!f.reflect} onChange={(reflect) => set({ reflect })} testid="payment-reflect-switch"
          label={isBorc ? "Kasadan düş" : "Kasaya ekle"} hint="Kapalıysa yalnızca borç kaydı güncellenir" />
        {f.reflect && <AccChips value={f.accountId} onChange={(accountId) => set({ accountId })} testid="payment-account" />}
      </div>
      <PrimaryBtn onClick={save} className="mt-6" data-testid="payment-save-btn">Kaydet</PrimaryBtn>
    </Sheet>
  );
}

export function DebtDetailSheet({ debt, onClose, onPay, onEdit }) {
  const { data, actions, money } = useKD();
  if (!debt) return <Sheet open={false} />;
  const acc = (id) => data.accounts.find((a) => a.id === id)?.name;
  return (
    <Sheet open onClose={onClose} title={debt.person} testid="debt-detail-sheet">
      <div className="grid grid-cols-3 gap-2 text-center">
        {[["Toplam", debt.total], ["Ödenen", debtPaid(debt)], ["Kalan", debtRemaining(debt)]].map(([l, v]) => (
          <div key={l} className="rounded-2xl bg-subtle py-3"><Label>{l}</Label><div className="mt-1 font-semibold tabular-nums text-[15px]">{money(v)}</div></div>
        ))}
      </div>
      {(debt.note || debt.due) && <p className="mt-3 text-sm text-ink2">{debt.note}{debt.due ? ` · Vade ${shortDate(debt.due)}` : ""}</p>}
      <Label className="mt-5 mb-1">Ödeme geçmişi</Label>
      {debt.payments.length === 0 ? <div className="text-sm text-ink3 py-4">Henüz ödeme yok.</div> : (
        <div className="divide-y divide-line">
          {[...debt.payments].sort((a, b) => (a.date < b.date ? 1 : -1)).map((p) => (
            <div key={p.id} className="flex items-center gap-3 py-2.5" data-testid={`payment-row-${p.id}`}>
              <div className="flex-1"><div className="text-sm font-medium tabular-nums">{money(p.amount)}</div><div className="text-xs text-ink3">{shortDate(p.date)}{p.txId ? ` · ${acc(p.accountId) || ""}` : " · kasaya işlenmedi"}</div></div>
              <button onClick={() => actions.deletePayment(debt.id, p.id)} className="h-10 w-10 grid place-items-center text-ink3" data-testid={`payment-delete-${p.id}`} aria-label="Ödemeyi sil"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      )}
      <div className="mt-6 grid grid-cols-[56px_56px_1fr] gap-2">
        <GhostBtn onClick={() => { actions.deleteDebt(debt.id); onClose(); }} className="h-14 px-0 text-exp" data-testid="debt-delete-btn" aria-label="Sil"><Trash2 size={18} /></GhostBtn>
        <GhostBtn onClick={() => onEdit(debt)} className="h-14 px-0" data-testid="debt-edit-btn" aria-label="Düzenle"><Pencil size={18} /></GhostBtn>
        <PrimaryBtn disabled={debtRemaining(debt) <= 0} onClick={() => onPay(debt)} data-testid="debt-detail-pay-btn">{debt.kind === "borc" ? "Ödeme yap" : "Tahsilat ekle"}</PrimaryBtn>
      </div>
    </Sheet>
  );
}

export function TemplateSheet({ tpl, onClose }) {
  const { data, actions } = useKD();
  const [f, setF] = useState({});
  const set = (p) => setF((x) => ({ ...x, ...p }));
  useEffect(() => {
    if (tpl) setF({ name: tpl.name || "", kind: tpl.kind || "expense", amount: tpl.amount ? String(tpl.amount).replace(".", ",") : "", category: tpl.category || "Fatura", accountId: tpl.accountId || data.accounts[0]?.id, day: tpl.day || "" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tpl]);
  if (!tpl) return <Sheet open={false} />;
  const cats = f.kind === "income" ? PICKABLE_INCOME : PICKABLE_EXPENSE;
  const save = () => {
    const amount = parseAmount(f.amount);
    if (!f.name.trim()) return toast.error("Kaleme bir ad ver");
    if (amount <= 0) return toast.error("Tutarı yaz");
    const day = Math.min(28, Math.max(0, parseInt(f.day, 10) || 0));
    actions.saveTemplate({ id: tpl.id, name: f.name.trim(), kind: f.kind, amount, category: f.category, accountId: f.accountId, day: day || null });
    onClose();
  };
  return (
    <Sheet open onClose={onClose} title={tpl.isNew ? "Sabit kalem" : "Sabit kalemi düzenle"} testid="template-sheet">
      <SegTabs value={f.kind} onChange={(kind) => set({ kind, category: kind === "income" ? "Maaş" : "Fatura" })} testid="template-kind" items={[{ id: "expense", label: "Gider" }, { id: "income", label: "Gelir" }]} />
      <div className="space-y-4 mt-4">
        <Field label="Ad"><input className={inputCls} value={f.name || ""} onChange={(e) => set({ name: e.target.value })} placeholder="Örn. Ev kirası" data-testid="template-name-input" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tutar"><input className={`${inputCls} tabular-nums`} inputMode="decimal" value={f.amount || ""} onChange={(e) => set({ amount: e.target.value })} placeholder="0" data-testid="template-amount-input" /></Field>
          <Field label="Ayın günü"><input className={`${inputCls} tabular-nums`} inputMode="numeric" value={f.day || ""} onChange={(e) => set({ day: e.target.value.replace(/\D/g, "") })} placeholder="1-28" data-testid="template-day-input" /></Field>
        </div>
        <div><Label className="mb-1.5">Kategori</Label>
          <div className="flex flex-wrap gap-2">{cats.map((c) => <Chip key={c.id} active={f.category === c.id} onClick={() => set({ category: c.id })} testid={`template-cat-${c.id}`} className="h-9 text-[13px]">{c.id}</Chip>)}</div>
        </div>
        <div><Label className="mb-1.5">Kasa</Label><AccChips value={f.accountId} onChange={(accountId) => set({ accountId })} testid="template-account" /></div>
      </div>
      <div className="mt-6 flex gap-2">
        {!tpl.isNew && <GhostBtn onClick={() => { actions.deleteTemplate(tpl.id); onClose(); }} className="h-14 w-14 px-0 text-exp" data-testid="template-delete-btn" aria-label="Sil"><Trash2 size={18} /></GhostBtn>}
        <PrimaryBtn onClick={save} data-testid="template-save-btn">Kaydet</PrimaryBtn>
      </div>
    </Sheet>
  );
}
