import { useState } from "react";
import { Plus, CalendarDays, Check, ChevronRight, CircleDollarSign } from "lucide-react";
import { useKD } from "@/lib/store";
import { debtPaid, debtRemaining, debtStatus, openDebtTotal, templateLogged, periodOf, todayISO, shortDate, getCat, uid, dayOrd } from "@/lib/kd";
import { Card, Label, Bar, SegTabs, GhostBtn, CatIcon } from "./Base";
import { DebtSheet, PaymentSheet, DebtDetailSheet, TemplateSheet } from "./DebtSheets";

const STATUS = {
  open: ["Açık", "bg-trfbg text-trf"], partial: ["Kısmi ödendi", "bg-[#3A3220] text-warm"],
  overdue: ["Vadesi geçti", "bg-expbg text-exp"], settled: ["Kapandı", "bg-incbg text-inc"],
};

function DebtCard({ d, onPay, onOpen }) {
  const { money } = useKD();
  const st = debtStatus(d);
  const paid = debtPaid(d);
  const isBorc = d.kind === "borc";
  return (
    <Card className="p-4" data-testid={`debt-card-${d.id}`}>
      <button onClick={onOpen} className="w-full text-left" data-testid={`debt-open-${d.id}`}>
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-[16px] font-semibold text-ink truncate">{d.person}</div>
            <div className="text-xs text-ink3 mt-0.5 truncate">{d.note || (isBorc ? "Vereceğim" : "Alacağım")}</div>
          </div>
          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${STATUS[st][1]}`} data-testid={`debt-status-${d.id}`}>{STATUS[st][0]}</span>
        </div>
        <div className="mt-3 flex items-end justify-between">
          <div>
            <Label>Kalan</Label>
            <div className={`text-xl font-semibold tabular-nums ${isBorc ? "text-trf" : "text-inc"}`} data-testid={`debt-remaining-${d.id}`}>{money(debtRemaining(d))}</div>
          </div>
          <div className="text-right text-xs text-ink3 tabular-nums">
            <div>Toplam {money(d.total)}</div>
            {d.due && <div className={`mt-0.5 inline-flex items-center gap-1 ${st === "overdue" ? "text-exp" : ""}`}><CalendarDays size={12} /> Vade {shortDate(d.due)}</div>}
          </div>
        </div>
        <Bar value={(paid / d.total) * 100} color={isBorc ? "#7FAECB" : "#5FB98A"} className="mt-3" />
      </button>
      {st !== "settled" && (
        <GhostBtn onClick={onPay} className="mt-3 w-full" data-testid={`debt-pay-btn-${d.id}`}>
          <CircleDollarSign size={16} /> {isBorc ? "Ödeme yap" : "Tahsilat ekle"}
        </GhostBtn>
      )}
    </Card>
  );
}

function Templates() {
  const { data, actions, money } = useKD();
  const [edit, setEdit] = useState(null);
  const key = periodOf(todayISO(), data.settings.monthStart);
  return (
    <div>
      <p className="text-sm text-ink2 leading-relaxed">Kira, fatura, abonelik gibi her ay tekrar eden kalemler. Tek dokunuşla bu aya işlenir; işlenmeyenler kasa ekranında “planlı sabit” olarak görünür.</p>
      <div className="mt-4 space-y-2.5">
        {data.templates.length === 0 && <Card className="p-6 text-center text-sm text-ink3" data-testid="templates-empty">Henüz sabit kalem yok.</Card>}
        {data.templates.map((t) => {
          const done = templateLogged(data, t, key);
          return (
            <Card key={t.id} className="p-3 pl-4 flex items-center gap-3" data-testid={`template-row-${t.id}`}>
              <button onClick={() => setEdit(t)} className="flex items-center gap-3 flex-1 min-w-0 text-left" data-testid={`template-edit-${t.id}`}>
                <CatIcon cat={getCat(t.category)} />
                <div className="min-w-0">
                  <div className="text-[15px] font-medium text-ink truncate">{t.name}</div>
                  <div className="text-xs text-ink3 tabular-nums">{t.day ? `Her ayın ${dayOrd(t.day)} · ` : ""}<span className={t.kind === "income" ? "text-inc" : "text-exp"}>{money(t.amount)}</span></div>
                </div>
              </button>
              {done ? (
                <span className="h-11 px-3 rounded-2xl bg-incbg text-inc text-sm font-semibold inline-flex items-center gap-1" data-testid={`template-done-${t.id}`}><Check size={16} /> İşlendi</span>
              ) : (
                <button onClick={() => actions.logTemplate(t)} className="h-11 px-4 rounded-2xl bg-ink text-paper text-sm font-semibold" data-testid={`template-log-${t.id}`}>İşle</button>
              )}
            </Card>
          );
        })}
      </div>
      <GhostBtn onClick={() => setEdit({ id: uid(), isNew: true })} className="mt-4 w-full h-14" data-testid="add-template-btn"><Plus size={18} /> Sabit kalem ekle</GhostBtn>
      <TemplateSheet tpl={edit} onClose={() => setEdit(null)} />
    </div>
  );
}

export default function DebtsView() {
  const { data, money } = useKD();
  const [tab, setTab] = useState("borc");
  const [showClosed, setShowClosed] = useState(false);
  const [newDebt, setNewDebt] = useState(null);
  const [pay, setPay] = useState(null);
  const [open, setOpen] = useState(null);
  const debt = openDebtTotal(data, "borc");
  const recv = openDebtTotal(data, "alacak");
  const list = data.debts.filter((d) => d.kind === tab && (showClosed ? debtRemaining(d) <= 0 : debtRemaining(d) > 0)).sort((a, b) => (a.due || "9") < (b.due || "9") ? -1 : 1);
  const openDetail = open && data.debts.find((d) => d.id === open);

  return (
    <div className="px-5 pt-4">
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4 bg-trfbg border-transparent" data-testid="debt-summary-borc">
          <Label>Vereceğim</Label>
          <div className="mt-1 text-xl font-semibold tabular-nums text-trf">{money(debt)}</div>
        </Card>
        <Card className="p-4 bg-incbg border-transparent" data-testid="debt-summary-alacak">
          <Label>Alacağım</Label>
          <div className="mt-1 text-xl font-semibold tabular-nums text-inc">{money(recv)}</div>
        </Card>
      </div>
      <div className="mt-2 text-xs text-ink3 text-center tabular-nums" data-testid="debt-net">Net durum: {money(recv - debt, { signed: true })}</div>

      <div className="mt-5">
        <SegTabs value={tab} onChange={setTab} testid="debt-tab" items={[{ id: "borc", label: "Borçlarım" }, { id: "alacak", label: "Alacaklarım" }, { id: "sabit", label: "Sabitler" }]} />
      </div>

      <div className="mt-5">
        {tab === "sabit" ? <Templates /> : (
          <>
            <div className="flex items-center justify-between">
              <button onClick={() => setShowClosed(!showClosed)} className="h-10 text-sm text-ink2 inline-flex items-center gap-1" data-testid="debt-toggle-closed">
                {showClosed ? "Açık olanları göster" : "Kapananları göster"} <ChevronRight size={14} />
              </button>
              <GhostBtn onClick={() => setNewDebt({ kind: tab })} className="h-10" data-testid="add-debt-btn"><Plus size={16} /> {tab === "borc" ? "Borç ekle" : "Alacak ekle"}</GhostBtn>
            </div>
            <div className="mt-3 space-y-3">
              {list.length === 0 && (
                <Card className="p-6 text-center" data-testid="debts-empty">
                  <div className="text-sm text-ink2">{showClosed ? "Kapanmış kayıt yok." : tab === "borc" ? "Açık borcun yok. Güzel haber." : "Kimseden alacağın görünmüyor."}</div>
                </Card>
              )}
              {list.map((d) => <DebtCard key={d.id} d={d} onPay={() => setPay(d)} onOpen={() => setOpen(d.id)} />)}
            </div>
          </>
        )}
      </div>
      <DebtSheet init={newDebt} onClose={() => setNewDebt(null)} />
      <PaymentSheet debt={pay} onClose={() => setPay(null)} />
      <DebtDetailSheet debt={openDetail} onClose={() => setOpen(null)} onPay={(d) => { setOpen(null); setPay(d); }} onEdit={(d) => { setOpen(null); setNewDebt(d); }} />
    </div>
  );
}
