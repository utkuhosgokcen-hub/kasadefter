import { useState } from "react";
import { ArrowLeftRight, Plus, Repeat, BookOpen, ChevronRight } from "lucide-react";
import { useKD } from "@/lib/store";
import { balances, todayISO, periodOf, openDebtTotal, pendingTemplates, accountIcon, uid } from "@/lib/kd";
import { Card, Label, Bar, GhostBtn } from "./Base";
import { TxList } from "./TxList";
import { AccountSheet } from "./AccountSheet";

function TodayStrip() {
  const { data, money } = useKD();
  const today = todayISO();
  const tx = data.txs.filter((t) => t.date === today);
  const spent = tx.filter((t) => t.type === "expense").reduce((a, t) => a + t.amount, 0);
  const inc = tx.filter((t) => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const limit = Number(data.settings.dailyLimit) || 0;
  const pct = limit ? (spent / limit) * 100 : 0;
  const tone = pct >= 100 ? "#E8806E" : pct >= 75 ? "#E0B33A" : "#5FB98A";
  return (
    <Card className="p-4" data-testid="today-strip">
      <div className="grid grid-cols-2 divide-x divide-line">
        <div className="pr-4">
          <Label>Bugün harcanan</Label>
          <div className="mt-1 text-xl font-semibold tabular-nums text-exp" data-testid="today-spent">{money(spent)}</div>
        </div>
        <div className="pl-4">
          <Label>Bugün net</Label>
          <div className={`mt-1 text-xl font-semibold tabular-nums ${inc - spent >= 0 ? "text-inc" : "text-exp"}`} data-testid="today-net">{money(inc - spent, { signed: true })}</div>
        </div>
      </div>
      {limit > 0 && (
        <div className="mt-3" data-testid="daily-limit-indicator">
          <Bar value={pct} color={tone} />
          <div className="mt-1.5 text-xs text-ink2">
            {pct >= 100 ? `Günlük limiti ${money(spent - limit)} aştın, yarın daha sakin bir gün olabilir.` : `Günlük limit ${money(limit)} · ${money(limit - spent)} kaldı`}
          </div>
        </div>
      )}
    </Card>
  );
}

function TotalCard({ bal }) {
  const { data, money } = useKD();
  const total = data.accounts.reduce((a, x) => a + (bal[x.id] || 0), 0);
  const debt = openDebtTotal(data, "borc");
  const recv = openDebtTotal(data, "alacak");
  const planned = pendingTemplates(data, periodOf(todayISO(), data.settings.monthStart)).filter((t) => t.kind === "expense").reduce((a, t) => a + t.amount, 0);
  const free = total - debt - planned;
  return (
    <Card className="p-5 mt-3 bg-[#111214] border-[#2F3238] text-ink" data-testid="total-card">
      <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink3">Toplam kasa</div>
      <div className="mt-1 font-serif text-[38px] leading-tight font-semibold tabular-nums" data-testid="total-balance">{money(total)}</div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
        {[["Açık borç", debt, "total-open-debt"], ["Alacak", recv, "total-receivable"], ["Planlı sabit", planned, "total-planned"]].map(([l, v, id]) => (
          <div key={id} className="rounded-2xl bg-white/[0.05] border border-white/[0.04] px-2.5 py-2">
            <div className="text-ink3">{l}</div>
            <div className="mt-0.5 font-semibold tabular-nums text-[13px]" data-testid={id}>{money(v)}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between rounded-2xl bg-card border border-line text-ink px-3.5 py-2.5">
        <span className="text-[13px] text-ink2">Borç ve sabitler sonrası serbest</span>
        <span className={`font-semibold tabular-nums ${free < 0 ? "text-exp" : "text-inc"}`} data-testid="free-funds">{money(free)}</span>
      </div>
    </Card>
  );
}

function Accounts({ bal, onTransfer }) {
  const { data, money } = useKD();
  const [edit, setEdit] = useState(null);
  return (
    <section className="mt-8">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-lg font-semibold text-ink">Kasalar</h2>
        <div className="flex gap-2">
          <GhostBtn onClick={onTransfer} data-testid="open-transfer-btn" className="h-10 text-trf"><ArrowLeftRight size={16} /> Virman</GhostBtn>
          <GhostBtn onClick={() => setEdit({ id: uid(), name: "", type: "pocket", opening: 0, isNew: true })} data-testid="add-account-btn" className="h-10 w-10 px-0" aria-label="Kasa ekle"><Plus size={18} className="shrink-0 min-w-[18px]" /></GhostBtn>
        </div>
      </div>
      <Card className="mt-3 divide-y divide-line">
        {data.accounts.map((a) => {
          const Icon = accountIcon(a.type);
          const v = bal[a.id] || 0;
          return (
            <button key={a.id} onClick={() => setEdit(a)} data-testid={`account-row-${a.id}`} className="w-full flex items-center gap-3 px-4 h-[68px] text-left active:bg-subtle/60 transition-colors first:rounded-t-3xl last:rounded-b-3xl">
              <div className="h-10 w-10 rounded-2xl bg-subtle grid place-items-center text-ink2"><Icon size={19} /></div>
              <div className="flex-1 min-w-0 text-[15px] font-medium text-ink truncate">{a.name}</div>
              <div className={`tabular-nums font-semibold ${v < 0 ? "text-exp" : "text-ink"}`} data-testid={`account-balance-${a.id}`}>{money(v)}</div>
              <ChevronRight size={16} className="text-ink3" />
            </button>
          );
        })}
      </Card>
      <AccountSheet account={edit} onClose={() => setEdit(null)} />
    </section>
  );
}

function EmptyState({ onAdd }) {
  const { actions } = useKD();
  return (
    <Card className="mt-8 p-6 text-center" data-testid="empty-state">
      <div className="mx-auto h-14 w-14 rounded-2xl bg-subtle grid place-items-center text-ink2"><BookOpen size={26} /></div>
      <h3 className="mt-4 font-serif text-lg font-semibold text-ink">Defterin henüz boş</h3>
      <p className="mt-1.5 text-sm text-ink2 leading-relaxed">İlk gelirini ya da harcamanı ekleyerek başla. Ya da nasıl göründüğüne bakmak için örnek verileri yükle; sonra tek dokunuşla temizlersin.</p>
      <div className="mt-5 grid gap-2">
        <button onClick={onAdd} className="h-12 rounded-2xl bg-ink text-paper font-semibold" data-testid="empty-add-btn">İlk kaydı ekle</button>
        <button onClick={actions.loadSample} className="h-12 rounded-2xl border border-line2 text-ink font-medium" data-testid="empty-sample-btn">Örnek verileri yükle</button>
      </div>
    </Card>
  );
}

export default function KasaView({ onAdd, onEdit, onTransfer }) {
  const { data, actions, money } = useKD();
  const bal = balances(data);
  const last = [...data.txs].filter((t) => !t.debtId && t.type !== "transfer").sort((a, b) => b.createdAt - a.createdAt)[0];
  const repeat = () => actions.saveTx({ ...last, id: uid(), date: todayISO(), createdAt: Date.now(), templateId: undefined });
  return (
    <div className="px-5 pt-4">
      <TodayStrip />
      <TotalCard bal={bal} />
      {last && (
        <button onClick={repeat} data-testid="repeat-last-btn" className="mt-3 w-full h-14 rounded-2xl border border-dashed border-line2 bg-card/60 px-4 flex items-center gap-3 active:bg-subtle transition-colors">
          <Repeat size={18} className="text-ink2" />
          <span className="flex-1 text-left text-sm text-ink2 truncate">Son kaydı tekrarla: <span className="text-ink font-medium">{last.note || last.category}</span></span>
          <span className={`tabular-nums text-sm font-semibold ${last.type === "income" ? "text-inc" : "text-exp"}`}>{money(last.amount)}</span>
        </button>
      )}
      <Accounts bal={bal} onTransfer={onTransfer} />
      {data.txs.length === 0 ? <EmptyState onAdd={onAdd} /> : <TxList onEdit={onEdit} />}
    </div>
  );
}
