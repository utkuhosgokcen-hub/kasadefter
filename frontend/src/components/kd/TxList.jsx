import { useMemo, useState } from "react";
import { Search, X, ArrowLeftRight } from "lucide-react";
import { useKD } from "@/lib/store";
import { getCat, dayLabel, sortTxs, periodOf, todayISO } from "@/lib/kd";
import { CatIcon, Chip } from "./Base";

export function TxRow({ t, onClick }) {
  const { data, money } = useKD();
  const acc = (id) => data.accounts.find((a) => a.id === id)?.name || "Silinmiş kasa";
  const isT = t.type === "transfer";
  const cat = isT ? { icon: ArrowLeftRight, color: "#7FAECB" } : getCat(t.category);
  const title = isT ? "Virman" : t.note || t.category;
  const sub = isT ? `${acc(t.accountId)} → ${acc(t.toAccountId)}` : [t.note ? t.category : null, acc(t.accountId)].filter(Boolean).join(" · ");
  const color = isT ? "text-trf" : t.type === "income" ? "text-inc" : "text-exp";
  return (
    <button onClick={onClick} data-testid={`tx-row-${t.id}`} className="w-full flex items-center gap-3 py-3 text-left active:bg-subtle/70 rounded-2xl -mx-2 px-2 transition-colors">
      <CatIcon cat={cat} />
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-medium text-ink truncate">{title}</div>
        <div className="text-xs text-ink3 truncate mt-0.5">
          {sub}{t.tags?.length ? <span className="text-ink2"> · {t.tags.map((x) => "#" + x).join(" ")}</span> : null}
        </div>
      </div>
      <div className={`tabular-nums text-[15px] font-semibold shrink-0 ${color}`}>
        {isT ? money(t.amount) : money(t.type === "income" ? t.amount : -t.amount, { signed: true })}
      </div>
    </button>
  );
}

export function TxList({ onEdit }) {
  const { data, money } = useKD();
  const [q, setQ] = useState("");
  const [scope, setScope] = useState("month");
  const [cat, setCat] = useState(null);
  const [limit, setLimit] = useState(40);
  const curKey = periodOf(todayISO(), data.settings.monthStart);

  const base = useMemo(() => (scope === "month" ? data.txs.filter((t) => periodOf(t.date, data.settings.monthStart) === curKey) : data.txs), [data, scope, curKey]);
  const cats = useMemo(() => Array.from(new Set(base.filter((t) => t.type !== "transfer").map((t) => t.category))), [base]);
  const filtered = useMemo(() => {
    const s = q.trim().toLocaleLowerCase("tr").replace(/^#/, "");
    return sortTxs(base.filter((t) => {
      if (cat && t.category !== cat) return false;
      if (!s) return true;
      return [t.note, t.category, ...(t.tags || [])].some((x) => String(x || "").toLocaleLowerCase("tr").includes(s));
    }));
  }, [base, q, cat]);

  const inc = filtered.filter((t) => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const exp = filtered.filter((t) => t.type === "expense").reduce((a, t) => a + t.amount, 0);
  const groups = [];
  filtered.slice(0, limit).forEach((t) => {
    const g = groups[groups.length - 1];
    if (g && g.date === t.date) g.items.push(t); else groups.push({ date: t.date, items: [t] });
  });
  const dayExp = (d) => data.txs.filter((t) => t.date === d && t.type === "expense").reduce((a, t) => a + t.amount, 0);
  const active = q || cat;

  return (
    <section className="mt-8" data-testid="tx-section">
      <div className="flex items-end justify-between">
        <h2 className="font-serif text-lg font-semibold text-ink">Hareketler</h2>
        <div className="flex gap-1.5">
          <Chip active={scope === "month"} onClick={() => setScope("month")} testid="tx-scope-month" className="h-9 text-[13px]">Bu ay</Chip>
          <Chip active={scope === "all"} onClick={() => setScope("all")} testid="tx-scope-all" className="h-9 text-[13px]">Tümü</Chip>
        </div>
      </div>

      <div className="relative mt-3">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink3" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Not, kategori ya da #etiket ara"
          data-testid="tx-search-input"
          className="w-full h-12 rounded-2xl border border-line2 bg-card pl-11 pr-11 text-base text-ink placeholder:text-ink3 outline-none focus:border-ink/40" />
        {q && <button onClick={() => setQ("")} className="absolute right-1 top-1/2 -translate-y-1/2 h-10 w-10 grid place-items-center text-ink3" data-testid="tx-search-clear"><X size={18} /></button>}
      </div>

      {cats.length > 0 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 mt-3 pb-1">
          <Chip active={!cat} onClick={() => setCat(null)} testid="tx-cat-all" className="h-9 text-[13px]">Hepsi</Chip>
          {cats.map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(cat === c ? null : c)} testid={`tx-cat-${c}`} className="h-9 text-[13px]">{c}</Chip>)}
        </div>
      )}

      <div className="mt-3 rounded-2xl bg-subtle px-4 py-3 flex items-center justify-between text-sm" data-testid="tx-filter-totals">
        <span className="text-ink2">{filtered.length} kayıt{active ? " (filtreli)" : ""}</span>
        <span className="tabular-nums flex gap-3">
          <span className="text-inc font-semibold" data-testid="tx-filter-income">{money(inc, { signed: true })}</span>
          <span className="text-exp font-semibold" data-testid="tx-filter-expense">{money(-exp, { signed: true })}</span>
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center text-sm text-ink3 py-10" data-testid="tx-empty">{active ? "Bu aramaya uyan kayıt yok." : "Bu dönemde henüz kayıt yok."}</div>
      ) : (
        <div className="mt-2">
          {groups.map((g) => (
            <div key={g.date} className="mt-4">
              <div className="flex items-center justify-between text-xs text-ink3 pb-1 border-b border-line">
                <span className="font-semibold uppercase tracking-[0.1em]">{dayLabel(g.date)}</span>
                <span className="tabular-nums">Harcanan {money(dayExp(g.date))}</span>
              </div>
              {g.items.map((t) => <TxRow key={t.id} t={t} onClick={() => onEdit(t)} />)}
            </div>
          ))}
          {filtered.length > limit && (
            <button onClick={() => setLimit(limit + 40)} className="w-full h-12 mt-3 rounded-2xl border border-line2 text-sm font-medium text-ink2" data-testid="tx-load-more">
              Daha fazla göster ({filtered.length - limit})
            </button>
          )}
        </div>
      )}
    </section>
  );
}
