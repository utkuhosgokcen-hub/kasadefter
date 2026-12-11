import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Trash2, Repeat } from "lucide-react";
import { useKD } from "@/lib/store";
import { PICKABLE_EXPENSE, PICKABLE_INCOME, MICRO_PRESETS, getCat, todayISO, addDays, parseAmount, extractTags, uid, currencySymbol } from "@/lib/kd";
import { Sheet, Label, Chip, SegTabs, PrimaryBtn, GhostBtn, inputCls } from "./Base";

const blank = (type, accounts) => ({
  type, amount: "", category: type === "income" ? "Maaş" : "Market", accountId: accounts[0]?.id,
  toAccountId: accounts[1]?.id || accounts[0]?.id, date: todayISO(), note: "", tags: "",
});

function CategoryGrid({ type, value, onChange }) {
  const list = type === "income" ? PICKABLE_INCOME : PICKABLE_EXPENSE;
  const all = list.some((c) => c.id === value) ? list : [...list, getCat(value)];
  return (
    <div className="grid grid-cols-4 gap-2">
      {all.map((c) => {
        const Icon = c.icon;
        const on = value === c.id;
        return (
          <button key={c.id} type="button" onClick={() => onChange(c.id)} data-testid={`add-cat-${c.id}`}
            className={`h-[68px] rounded-2xl border flex flex-col items-center justify-center gap-1 px-1 transition-colors ${on ? "border-ink bg-card" : "border-line bg-card/60"}`}>
            <Icon size={20} style={{ color: c.color }} strokeWidth={on ? 2.2 : 1.8} />
            <span className={`text-[11px] leading-tight text-center ${on ? "text-ink font-semibold" : "text-ink2"}`}>{c.id}</span>
          </button>
        );
      })}
    </div>
  );
}

function AccountPick({ label, value, onChange, testid, exclude }) {
  const { data } = useKD();
  return (
    <div>
      <Label className="mb-1.5">{label}</Label>
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5">
        {data.accounts.filter((a) => a.id !== exclude).map((a) => <Chip key={a.id} active={value === a.id} onClick={() => onChange(a.id)} testid={`${testid}-${a.id}`}>{a.name}</Chip>)}
      </div>
    </div>
  );
}

export function AddSheet({ open, onClose, editTx, initialType = "expense" }) {
  const { data, actions } = useKD();
  const [f, setF] = useState(() => blank(initialType, data.accounts));
  const set = (patch) => setF((p) => ({ ...p, ...patch }));
  const sym = currencySymbol(data.settings.currency);

  useEffect(() => {
    if (!open) return;
    if (editTx) setF({ ...editTx, amount: String(editTx.amount).replace(".", ","), tags: (editTx.tags || []).map((t) => "#" + t).join(" ") });
    else setF(blank(initialType, data.accounts));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editTx, initialType]);

  const last = useMemo(() => [...data.txs].filter((t) => !t.debtId).sort((a, b) => b.createdAt - a.createdAt)[0], [data.txs]);
  const recentTags = useMemo(() => Array.from(new Set(data.txs.flatMap((t) => t.tags || []))).slice(0, 10), [data.txs]);
  const tone = f.type === "income" ? "inc" : f.type === "transfer" ? "trf" : "exp";
  const addAmt = (n) => set({ amount: String(parseAmount(f.amount) + n).replace(".", ",") });
  const toggleTag = (tg) => {
    const has = extractTags(f.tags).includes(tg);
    set({ tags: has ? f.tags.replace(new RegExp(`#${tg}\\b`, "giu"), "").replace(/\s+/g, " ").trim() : `${f.tags} #${tg}`.trim() });
  };

  const save = () => {
    const amount = parseAmount(f.amount);
    if (amount <= 0) return toast.error("Tutarı yazmayı unuttun");
    if (f.type === "transfer" && f.accountId === f.toAccountId) return toast.error("Aynı kasaya virman yapılamaz");
    const tags = Array.from(new Set([...extractTags(f.tags), ...extractTags(f.note)]));
    const tx = {
      ...(editTx || {}), id: editTx?.id || uid(), createdAt: editTx?.createdAt || Date.now(),
      type: f.type, amount, accountId: f.accountId, date: f.date || todayISO(), note: f.note.trim(), tags,
      category: f.type === "transfer" ? "Virman" : f.category,
      toAccountId: f.type === "transfer" ? f.toAccountId : undefined,
    };
    actions.saveTx(tx);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={editTx ? "Kaydı düzenle" : "Yeni kayıt"} testid="add-sheet">
      {!editTx && (
        <SegTabs value={f.type} onChange={(type) => set({ type, category: type === "income" ? "Maaş" : "Market" })} testid="add-type"
          items={[{ id: "expense", label: "Gider", color: "#E8806E" }, { id: "income", label: "Gelir", color: "#5FB98A" }, { id: "transfer", label: "Virman", color: "#7FAECB" }]} />
      )}
      {!editTx && last && (
        <button type="button" data-testid="add-repeat-last-btn"
          onClick={() => setF({ ...blank(last.type, data.accounts), ...last, date: todayISO(), amount: String(last.amount).replace(".", ","), tags: (last.tags || []).map((t) => "#" + t).join(" ") })}
          className="mt-3 w-full h-11 rounded-xl bg-subtle text-sm text-ink2 flex items-center justify-center gap-2">
          <Repeat size={15} /> Son kaydı doldur: <span className="font-medium text-ink truncate max-w-[150px]">{last.note || last.category}</span>
        </button>
      )}

      <div className={`mt-4 rounded-3xl px-5 py-4 ${tone === "inc" ? "bg-incbg" : tone === "trf" ? "bg-trfbg" : "bg-expbg"}`}>
        <Label>Tutar</Label>
        <div className="flex items-baseline gap-2 mt-1">
          <span className={`font-serif text-3xl ${tone === "inc" ? "text-inc" : tone === "trf" ? "text-trf" : "text-exp"}`}>{sym}</span>
          <input value={f.amount} onChange={(e) => set({ amount: e.target.value.replace(/[^\d.,]/g, "") })} inputMode="decimal" placeholder="0"
            data-testid="input-amount" className="w-full min-w-0 bg-transparent font-serif text-[40px] leading-none font-semibold tabular-nums text-ink outline-none placeholder:text-ink3/50" />
        </div>
        <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar">
          {(f.type === "expense" ? [10, 20, 50, 100, 500] : [100, 500, 1000, 5000]).map((n) => (
            <button key={n} type="button" onClick={() => addAmt(n)} data-testid={`add-amount-plus-${n}`} className="h-9 px-3 rounded-full bg-card/80 border border-line text-[13px] font-semibold text-ink2 tabular-nums shrink-0">+{n}</button>
          ))}
        </div>
      </div>

      {f.type === "expense" && !editTx && (
        <div className="mt-5">
          <Label className="mb-1.5">Ufak harcamalar · tek dokunuş</Label>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5">
            {MICRO_PRESETS.map((p) => (
              <button key={p.label} type="button" data-testid={`preset-${p.label}`}
                onClick={() => set({ amount: String(p.amount), category: p.category, note: p.label })}
                className="h-11 px-3.5 rounded-2xl border border-line2 bg-card shrink-0 text-sm text-ink flex items-center gap-1.5">
                {p.label} <span className="text-ink3 tabular-nums">{p.amount}{sym}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5 space-y-5">
        {f.type === "transfer" ? (
          <>
            <AccountPick label="Hangi kasadan" value={f.accountId} onChange={(v) => set({ accountId: v, toAccountId: f.toAccountId === v ? data.accounts.find((a) => a.id !== v)?.id : f.toAccountId })} testid="add-from" />
            <AccountPick label="Hangi kasaya" value={f.toAccountId} onChange={(v) => set({ toAccountId: v })} testid="add-to" exclude={f.accountId} />
          </>
        ) : (
          <>
            <div><Label className="mb-1.5">Kategori</Label><CategoryGrid type={f.type} value={f.category} onChange={(category) => set({ category })} /></div>
            <AccountPick label={f.type === "income" ? "Hangi kasaya girdi" : "Hangi kasadan çıktı"} value={f.accountId} onChange={(v) => set({ accountId: v })} testid="add-account" />
          </>
        )}

        <div>
          <Label className="mb-1.5">Tarih</Label>
          <div className="flex gap-2">
            <Chip active={f.date === todayISO()} onClick={() => set({ date: todayISO() })} testid="add-date-today">Bugün</Chip>
            <Chip active={f.date === addDays(todayISO(), -1)} onClick={() => set({ date: addDays(todayISO(), -1) })} testid="add-date-yesterday">Dün</Chip>
            <input type="date" value={f.date} onChange={(e) => set({ date: e.target.value })} data-testid="add-date-input"
              className="h-10 flex-1 min-w-0 rounded-full border border-line2 bg-card px-3 text-sm text-ink" />
          </div>
        </div>

        <div>
          <Label className="mb-1.5">Not</Label>
          <input className={inputCls} value={f.note} onChange={(e) => set({ note: e.target.value })} placeholder="Kısa bir not (isteğe bağlı)" maxLength={80} data-testid="input-note" />
        </div>
        <div>
          <Label className="mb-1.5">Etiketler</Label>
          <input className={inputCls} value={f.tags} onChange={(e) => set({ tags: e.target.value })} placeholder="#kahve #iş" data-testid="input-tags" />
          {recentTags.length > 0 && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 mt-2">
              {recentTags.map((tg) => <Chip key={tg} active={extractTags(f.tags).includes(tg)} onClick={() => toggleTag(tg)} testid={`tag-chip-${tg}`} className="h-9 text-[13px]">#{tg}</Chip>)}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        {editTx && <GhostBtn onClick={() => { actions.deleteTx(editTx.id); onClose(); }} className="h-14 w-14 px-0 text-exp" data-testid="add-delete-btn" aria-label="Sil"><Trash2 size={18} /></GhostBtn>}
        <PrimaryBtn onClick={save} data-testid="add-save-btn">{editTx ? "Değişiklikleri kaydet" : f.type === "income" ? "Geliri kaydet" : f.type === "transfer" ? "Virmanı yap" : "Gideri kaydet"}</PrimaryBtn>
      </div>
    </Sheet>
  );
}
