import { useRef, useState } from "react";
import { toast } from "sonner";
import { FileJson, FileSpreadsheet, Upload, Database, Trash2, ChevronDown, Pencil, Users } from "lucide-react";
import { useProfiles } from "@/lib/profiles";
import { RenameSheet, ProfilesSheet, Initial } from "./ProfileSheets";
import { Switch } from "@/components/ui/switch";
import { useKD } from "@/lib/store";
import { CURRENCIES, PICKABLE_EXPENSE, dayOrd, parseAmount, toCSV, download, todayISO } from "@/lib/kd";
import { Card, Label, Chip, Sheet, PrimaryBtn, GhostBtn, LogoMark } from "./Base";

const Row = ({ title, hint, children }) => (
  <div className="flex items-center gap-3 px-4 py-3.5 min-h-[64px]">
    <div className="flex-1 min-w-0"><div className="text-[15px] font-medium text-ink">{title}</div>{hint && <div className="text-xs text-ink3 mt-0.5">{hint}</div>}</div>
    {children}
  </div>
);

const AmountInput = ({ value, onSave, testid }) => {
  const [v, setV] = useState(value ? String(value).replace(".", ",") : "");
  return (
    <input value={v} onChange={(e) => setV(e.target.value)} onBlur={() => onSave(parseAmount(v))} inputMode="decimal" placeholder="Yok"
      data-testid={testid} className="w-28 h-11 rounded-xl border border-line2 bg-paper px-3 text-right text-base tabular-nums outline-none focus:border-ink/40" />
  );
};

export default function SettingsView() {
  const { data, actions } = useKD();
  const s = data.settings;
  const fileRef = useRef(null);
  const [showCats, setShowCats] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const hasData = data.txs.length > 0 || data.debts.length > 0;
  const { active, profiles } = useProfiles();
  const [sheet, setSheet] = useState(null);
  const slug = (active?.name || "profil").toLocaleLowerCase("tr").replace(/[^a-z0-9çğıöşü]+/g, "-").replace(/^-|-$/g, "");

  const onImport = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const obj = JSON.parse(r.result);
        if (!Array.isArray(obj.accounts) || !Array.isArray(obj.txs)) throw new Error();
        actions.importData(obj);
      } catch { toast.error("Bu dosya KasaDefter yedeği gibi görünmüyor"); }
    };
    r.readAsText(file);
  };
  const runConfirm = () => { confirm === "reset" ? actions.resetAll() : actions.loadSample(); setConfirm(null); };

  return (
    <div className="px-5 pt-4 pb-4">
      <Label className="mb-2">Profil</Label>
      <Card className="divide-y divide-line">
        <div className="flex items-center gap-3 px-4 py-3.5" data-testid="settings-active-profile">
          <Initial name={active?.name} active />
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-semibold text-ink truncate">{active?.name}</div>
            <div className="text-xs text-ink3">Bu cihazda {profiles.length} profil</div>
          </div>
        </div>
        <button onClick={() => setSheet("rename")} className="w-full h-14 px-4 flex items-center gap-3 text-[15px] text-ink" data-testid="settings-rename-btn"><Pencil size={17} className="text-ink2" /> Kullanıcı adını düzenle</button>
        <button onClick={() => setSheet("profiles")} className="w-full h-14 px-4 flex items-center gap-3 text-[15px] text-ink" data-testid="settings-profiles-btn"><Users size={17} className="text-ink2" /> Yeni profil ekle / profil değiştir</button>
      </Card>
      <RenameSheet open={sheet === "rename"} onClose={() => setSheet(null)} />
      <ProfilesSheet open={sheet === "profiles"} onClose={() => setSheet(null)} />

      <Label className="mt-7 mb-2">Görünüm</Label>
      <Card className="divide-y divide-line">
        <Row title="Tutarları gizle" hint="Bakiyeler •••• olarak görünür"><Switch checked={s.privacy} onCheckedChange={(privacy) => actions.setSettings({ privacy })} data-testid="settings-privacy-switch" /></Row>
        <Row title="Açılış animasyonu" hint="Uygulama açılırken logo ve isim kısa süre görünür"><Switch checked={s.splash} onCheckedChange={(splash) => actions.setSettings({ splash })} data-testid="settings-splash-switch" /></Row>
      </Card>

      <Label className="mt-7 mb-2">Para birimi ve dönem</Label>
      <Card className="divide-y divide-line">
        <div className="px-4 py-3.5">
          <div className="text-[15px] font-medium text-ink">Para birimi</div>
          <div className="flex gap-2 mt-2.5">
            {CURRENCIES.map((c) => <Chip key={c.id} active={s.currency === c.id} onClick={() => actions.setSettings({ currency: c.id })} testid={`settings-currency-${c.id}`} className="flex-1">{c.symbol} {c.id}</Chip>)}
          </div>
        </div>
        <Row title="Ay başlangıcı" hint="Maaş günün; ay sonu özeti bu günden başlar">
          <select value={s.monthStart} onChange={(e) => actions.setSettings({ monthStart: Number(e.target.value) })} data-testid="settings-month-start"
            className="h-11 rounded-xl border border-line2 bg-paper px-3 text-base tabular-nums">
            {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => <option key={d} value={d}>Her ayın {dayOrd(d)}</option>)}
          </select>
        </Row>
      </Card>

      <Label className="mt-7 mb-2">Harcama limitleri</Label>
      <Card className="divide-y divide-line">
        <Row title="Günlük limit" hint="Kasa ekranında nazik bir gösterge çıkar">
          <AmountInput value={s.dailyLimit} onSave={(dailyLimit) => actions.setSettings({ dailyLimit })} testid="settings-daily-limit" />
        </Row>
        <button onClick={() => setShowCats(!showCats)} className="w-full px-4 h-14 flex items-center justify-between text-[15px] font-medium text-ink" data-testid="settings-cat-limits-toggle">
          Kategori limitleri (aylık) <ChevronDown size={18} className={`text-ink3 transition-transform ${showCats ? "rotate-180" : ""}`} />
        </button>
        {showCats && PICKABLE_EXPENSE.map((c) => (
          <Row key={c.id} title={c.id}>
            <AmountInput value={s.catLimits?.[c.id]} onSave={(v) => actions.setSettings({ catLimits: { ...s.catLimits, [c.id]: v } })} testid={`settings-cat-limit-${c.id}`} />
          </Row>
        ))}
      </Card>

      <Label className="mt-7 mb-2">Yedek ve veri</Label>
      <Card className="p-4 grid grid-cols-2 gap-2">
        <GhostBtn onClick={() => { download(`kasadefter-${slug}-yedek-${todayISO()}.json`, JSON.stringify(data, null, 2), "application/json"); toast("Veriler dışa aktarıldı"); }} data-testid="export-json-btn"><FileJson size={16} /> JSON yedek</GhostBtn>
        <GhostBtn onClick={() => { download(`kasadefter-${slug}-hareketler-${todayISO()}.csv`, toCSV(data), "text/csv;charset=utf-8"); toast("CSV indirildi"); }} data-testid="export-csv-btn"><FileSpreadsheet size={16} /> CSV döküm</GhostBtn>
        <GhostBtn onClick={() => fileRef.current?.click()} className="col-span-2" data-testid="import-json-btn"><Upload size={16} /> Yedekten geri yükle (JSON)</GhostBtn>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onImport} data-testid="import-file-input" />
        <GhostBtn onClick={() => (hasData ? setConfirm("sample") : actions.loadSample())} className="col-span-2" data-testid="load-sample-btn"><Database size={16} /> Örnek verileri yükle</GhostBtn>
        <GhostBtn onClick={() => setConfirm("reset")} className="col-span-2 text-exp" data-testid="reset-data-btn"><Trash2 size={16} /> Tüm verileri temizle</GhostBtn>
      </Card>
      <p className="mt-2 text-xs text-ink3 leading-relaxed">Yedek, temizleme ve içe aktarma yalnızca açık olan profili ({active?.name}) etkiler. Kayıtlar sadece bu cihazda saklanır. Telefon değiştirmeden önce JSON yedek almayı unutma.</p>

      <div className="mt-10 flex flex-col items-center text-center" data-testid="settings-about">
        <LogoMark size={40} />
        <div className="mt-2 font-serif text-lg font-semibold">KasaDefter</div>
        <div className="text-xs tracking-[0.2em] uppercase text-ink3 mt-1">{active?.name}</div>
      </div>

      <Sheet open={!!confirm} onClose={() => setConfirm(null)} title={confirm === "reset" ? "Her şeyi temizle?" : "Örnek veriler yüklensin mi?"} testid="confirm-sheet">
        <p className="text-sm text-ink2 leading-relaxed">
          {confirm === "reset" ? "Tüm kayıtlar, borçlar ve sabit kalemler silinir. Kasaların sıfırlanır. Hemen ardından çıkan bildirimden geri alabilirsin." : "Mevcut kayıtların örnek verilerle değiştirilir. İstersen önce JSON yedek al."}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <GhostBtn onClick={() => setConfirm(null)} className="h-14" data-testid="confirm-cancel-btn">Vazgeç</GhostBtn>
          <PrimaryBtn onClick={runConfirm} className={confirm === "reset" ? "bg-exp" : ""} data-testid="confirm-ok-btn">{confirm === "reset" ? "Temizle" : "Yükle"}</PrimaryBtn>
        </div>
      </Sheet>
    </div>
  );
}
