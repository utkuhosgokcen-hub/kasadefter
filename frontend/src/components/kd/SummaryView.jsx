import { useState } from "react";
import { ChevronLeft, ChevronRight, ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { useKD } from "@/lib/store";
import { periodOf, todayISO, shiftPeriod, periodLabel, rangeLabel, periodStats, getCat, openDebtTotal } from "@/lib/kd";
import { Card, Label, Bar, CatIcon } from "./Base";

function Compare({ label, cur, prev, goodUp }) {
  const { money } = useKD();
  const diff = cur - prev;
  const pct = prev ? Math.round((diff / prev) * 100) : null;
  const good = diff === 0 ? null : goodUp ? diff > 0 : diff < 0;
  const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus;
  return (
    <div className="flex items-center py-3 gap-3" data-testid={`compare-${label}`}>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-ink">{label}</div>
        <div className="text-xs text-ink3 tabular-nums">Geçen ay {money(prev)}</div>
      </div>
      <div className="text-right">
        <div className="tabular-nums font-semibold text-ink">{money(cur)}</div>
        <div className={`text-xs tabular-nums inline-flex items-center gap-0.5 ${good === null ? "text-ink3" : good ? "text-inc" : "text-exp"}`}>
          <Icon size={13} /> {money(diff, { signed: true })}{pct !== null ? ` (${pct > 0 ? "+" : ""}${pct}%)` : ""}
        </div>
      </div>
    </div>
  );
}

function CategoryBreakdown({ s }) {
  const { data, money } = useKD();
  const limits = data.settings.catLimits || {};
  if (!s.cats.length) return <div className="text-sm text-ink3 py-6 text-center" data-testid="breakdown-empty">Bu dönemde gider yok.</div>;
  return (
    <div className="divide-y divide-line" data-testid="category-breakdown">
      {s.cats.map((c) => {
        const cat = getCat(c.name);
        const share = s.expense ? (c.amount / s.expense) * 100 : 0;
        const lim = Number(limits[c.name]) || 0;
        const lp = lim ? (c.amount / lim) * 100 : 0;
        return (
          <div key={c.name} className="py-3.5" data-testid={`breakdown-row-${c.name}`}>
            <div className="flex items-center gap-3">
              <CatIcon cat={cat} size={36} />
              <div className="flex-1 min-w-0">
                <div className="text-[15px] font-medium text-ink truncate">{c.name}</div>
                <div className="text-xs text-ink3">{c.count} kayıt</div>
              </div>
              <div className="text-right">
                <div className="tabular-nums font-semibold text-ink">{money(c.amount)}</div>
                <div className="text-xs tabular-nums text-ink2">%{share.toFixed(1).replace(".", ",")}</div>
              </div>
            </div>
            <Bar value={share} color={cat.color} className="mt-2.5" />
            {lim > 0 && (
              <div className={`mt-1.5 text-xs tabular-nums ${lp >= 100 ? "text-exp" : lp >= 80 ? "text-warm" : "text-ink3"}`} data-testid={`breakdown-limit-${c.name}`}>
                Limit {money(lim)} · %{Math.round(lp)} {lp >= 100 ? "· limit aşıldı" : lp >= 80 ? "· limite yaklaştın" : "kullanıldı"}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function SummaryView() {
  const { data, money } = useKD();
  const ms = data.settings.monthStart;
  const curKey = periodOf(todayISO(), ms);
  const [key, setKey] = useState(curKey);
  const s = periodStats(data, key);
  const p = periodStats(data, shiftPeriod(key, -1));
  const top = s.cats[0];
  const wkTotal = s.weekday + s.weekend;
  const wdAvg = s.weekdayDays ? s.weekday / s.weekdayDays : 0;
  const weAvg = s.weekendDays ? s.weekend / s.weekendDays : 0;
  const limit = Number(data.settings.dailyLimit) || 0;
  const overDays = limit ? Object.values(s.byDay).filter((v) => v > limit).length : 0;
  const debt = openDebtTotal(data, "borc");

  return (
    <div className="px-5 pt-4">
      <div className="flex items-center justify-between">
        <button onClick={() => setKey(shiftPeriod(key, -1))} className="h-12 w-12 grid place-items-center rounded-full border border-line2 bg-card" data-testid="summary-prev-btn" aria-label="Önceki ay"><ChevronLeft size={20} /></button>
        <div className="text-center">
          <div className="font-serif text-2xl font-semibold text-ink" data-testid="summary-period-label">{periodLabel(key)}</div>
          <div className="text-xs text-ink3 tabular-nums">{rangeLabel(key, ms)}</div>
        </div>
        <button onClick={() => setKey(shiftPeriod(key, 1))} disabled={key >= curKey} className="h-12 w-12 grid place-items-center rounded-full border border-line2 bg-card disabled:opacity-30" data-testid="summary-next-btn" aria-label="Sonraki ay"><ChevronRight size={20} /></button>
      </div>

      <Card className="mt-4 p-5" data-testid="summary-story">
        <Label>Ay sonu özeti</Label>
        <p className="mt-2 font-serif text-[19px] leading-snug text-ink">
          {s.expense || s.income ? (
            <>Bu dönem <span className="text-inc">{money(s.income)}</span> girdi, <span className="text-exp">{money(s.expense)}</span> çıktı.
              {top && <> En çok <b className="font-semibold">{top.name}</b> kalemine gitti ({money(top.amount)}, %{Math.round((top.amount / s.expense) * 100)}).</>}</>
          ) : "Bu dönem için henüz kayıt yok."}
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[["Gelir", s.income, "text-inc", "summary-income"], ["Gider", s.expense, "text-exp", "summary-expense"], ["Net", s.net, s.net >= 0 ? "text-inc" : "text-exp", "summary-net"]].map(([l, v, c, id]) => (
            <div key={id} className="rounded-2xl bg-subtle px-3 py-2.5">
              <div className="text-xs text-ink3">{l}</div>
              <div className={`mt-0.5 font-semibold tabular-nums text-[14px] ${c}`} data-testid={id}>{money(v, { signed: l === "Net" })}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-between text-sm rounded-2xl border border-line px-3.5 py-2.5">
          <span className="text-ink2">Kalan açık borç</span>
          <span className="font-semibold tabular-nums text-trf" data-testid="summary-remaining-debt">{money(debt)}</span>
        </div>
      </Card>

      <section className="mt-6">
        <h2 className="font-serif text-lg font-semibold text-ink">Nereye ne gitti?</h2>
        <Card className="mt-3 px-4"><CategoryBreakdown s={s} /></Card>
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-lg font-semibold text-ink">Bu ay vs. geçen ay</h2>
        <Card className="mt-3 px-4 divide-y divide-line">
          <Compare label="Gelir" cur={s.income} prev={p.income} goodUp />
          <Compare label="Gider" cur={s.expense} prev={p.expense} />
          <Compare label="Net" cur={s.net} prev={p.net} goodUp />
        </Card>
        {key === curKey && <p className="mt-2 text-xs text-ink3">Bu ay henüz bitmedi; karşılaştırma bugüne kadarki kayıtlarla yapılır.</p>}
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-lg font-semibold text-ink">Hafta içi / hafta sonu</h2>
        <Card className="mt-3 p-4" data-testid="weekday-weekend">
          <div className="flex h-3 rounded-full overflow-hidden bg-subtle">
            <div style={{ width: `${wkTotal ? (s.weekday / wkTotal) * 100 : 50}%` }} className="bg-trf" />
            <div className="flex-1 bg-warm" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-ink2"><span className="h-2 w-2 rounded-full bg-trf" /> Hafta içi · {s.weekdayDays} gün</div>
              <div className="font-semibold tabular-nums mt-0.5" data-testid="weekday-total">{money(s.weekday)}</div>
              <div className="text-xs text-ink3 tabular-nums">Günde ort. {money(wdAvg)}</div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-ink2"><span className="h-2 w-2 rounded-full bg-warm" /> Hafta sonu · {s.weekendDays} gün</div>
              <div className="font-semibold tabular-nums mt-0.5" data-testid="weekend-total">{money(s.weekend)}</div>
              <div className="text-xs text-ink3 tabular-nums">Günde ort. {money(weAvg)}</div>
            </div>
          </div>
        </Card>
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-lg font-semibold text-ink">Diğer hareketler</h2>
        <Card className="mt-3 px-4 divide-y divide-line text-sm">
          <div className="flex justify-between py-3"><span className="text-ink2">Kasalar arası virman ({s.transferCount})</span><span className="tabular-nums font-semibold text-trf" data-testid="summary-transfer">{money(s.transfer)}</span></div>
          <div className="flex justify-between py-3"><span className="text-ink2">Borç ödemeleri</span><span className="tabular-nums font-semibold text-trf" data-testid="summary-debt-pay">{money(s.debtPay)}</span></div>
          {limit > 0 && <div className="flex justify-between py-3"><span className="text-ink2">Günlük limit aşılan gün</span><span className="tabular-nums font-semibold" data-testid="summary-over-days">{overDays}</span></div>}
          {s.incomeCats.map((c) => (
            <div key={c.name} className="flex justify-between py-3"><span className="text-ink2">Gelir · {c.name}</span><span className="tabular-nums font-semibold text-inc">{money(c.amount)}</span></div>
          ))}
        </Card>
        <p className="mt-2 text-xs text-ink3">Virmanlar gelir/gider toplamına dahil edilmez; sadece paranın kasalar arasında yer değiştirmesidir.</p>
      </section>
    </div>
  );
}
