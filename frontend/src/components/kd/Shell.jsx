import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, WalletCards, Scale, Plus, ChartPie, Settings2 } from "lucide-react";
import { useKD } from "@/lib/store";
import { useProfiles, hasLegacyData } from "@/lib/profiles";
import { LogoMark, inputCls, PrimaryBtn } from "./Base";

export function Welcome({ onDone }) {
  const [name, setName] = useState("");
  const legacy = hasLegacyData();
  const submit = (e) => { e.preventDefault(); if (name.trim()) onDone(name.trim()); };
  return (
    <div className="min-h-[100dvh] w-full max-w-[440px] mx-auto bg-paper px-6 flex flex-col justify-center pt-[env(safe-area-inset-top)] pb-[calc(env(safe-area-inset-bottom)+24px)]" data-testid="welcome-screen">
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
        className="rounded-3xl bg-card border border-line p-6">
        <LogoMark size={52} />
        <h1 className="mt-5 font-serif text-[28px] leading-tight font-semibold text-ink">KasaDefter'e hoş geldin</h1>
        <p className="mt-2 text-sm text-ink2 leading-relaxed">Sana nasıl hitap edelim? Adın açılışta görünecek; kayıtların yalnızca bu cihazda, sana ait profilde saklanır.</p>
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Adın, örn. Eren Hoşgökçen"
          className={`${inputCls} mt-5 h-14`} data-testid="welcome-name-input" />
        {legacy && <p className="mt-2 text-xs text-ink3">Bu cihazdaki mevcut kayıtların bu profile aktarılacak.</p>}
        <PrimaryBtn type="submit" disabled={!name.trim()} className="mt-5" data-testid="welcome-start-btn">Başla</PrimaryBtn>
      </motion.form>
    </div>
  );
}

export function Splash({ onDone, name }) {
  useEffect(() => { const t = setTimeout(onDone, 1350); return () => clearTimeout(t); }, [onDone]);
  return (
    <motion.div data-testid="splash-screen" className="fixed inset-0 z-[60] bg-paper grid place-items-center"
      initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      <div className="flex flex-col items-center">
        <motion.div initial={{ opacity: 0, scale: 0.9, y: 6 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
          <LogoMark size={76} draw />
        </motion.div>
        <motion.div className="mt-5 font-serif text-[32px] font-semibold tracking-tight text-ink"
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}>
          KasaDefter
        </motion.div>
        <motion.div className="mt-3 h-px bg-ink/25" initial={{ width: 0 }} animate={{ width: 56 }} transition={{ delay: 0.45, duration: 0.5 }} />
        <motion.div data-testid="splash-signature" className="mt-3 text-[13px] tracking-[0.22em] uppercase text-ink2"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55, duration: 0.5 }}>
          {name}
        </motion.div>
      </div>
    </motion.div>
  );
}

const SUBTITLES = { kasa: "Kişisel kasa defteri", borc: "Borç & alacak", ozet: "Ay sonu özeti", ayarlar: "Ayarlar & yedek" };

export function Header({ tab }) {
  const { data, actions } = useKD();
  const { active } = useProfiles();
  const hidden = data.settings.privacy;
  return (
    <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur-md border-b border-line pt-[env(safe-area-inset-top)]">
      <div className="h-16 px-5 flex items-center gap-3">
        <LogoMark size={36} />
        <div className="min-w-0 flex-1">
          <div className="font-serif text-[21px] font-semibold leading-none text-ink" data-testid="app-title">KasaDefter</div>
          <div className="text-xs text-ink3 mt-1 truncate" data-testid="header-profile-name"><span className="text-ink2">{active?.name}</span> · {SUBTITLES[tab]}</div>
        </div>
        <button onClick={() => actions.setSettings({ privacy: !hidden })} data-testid="privacy-toggle-btn"
          aria-label={hidden ? "Tutarları göster" : "Tutarları gizle"}
          className={`h-11 w-11 grid place-items-center rounded-full border transition-colors ${hidden ? "bg-ink text-paper border-ink" : "bg-card text-ink2 border-line2"}`}>
          {hidden ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </header>
  );
}

const TABS = [
  { id: "kasa", label: "Kasa", icon: WalletCards },
  { id: "borc", label: "Borçlar", icon: Scale },
  { id: "add" },
  { id: "ozet", label: "Ay Sonu", icon: ChartPie },
  { id: "ayarlar", label: "Ayarlar", icon: Settings2 },
];

export function BottomNav({ tab, setTab, onAdd }) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 mx-auto w-full max-w-[440px] bg-card/95 backdrop-blur-md border-t border-line pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-5 h-16 items-center">
        {TABS.map((t) => t.id === "add" ? (
          <div key="add" className="grid place-items-center">
            <button onClick={onAdd} data-testid="nav-add-btn" aria-label="Yeni kayıt"
              className="-mt-7 h-[58px] w-[58px] rounded-full bg-ink text-paper grid place-items-center shadow-[0_8px_20px_rgba(0,0,0,0.45)] active:scale-95 transition-transform border-4 border-paper">
              <Plus size={26} strokeWidth={2.2} />
            </button>
          </div>
        ) : (
          <button key={t.id} onClick={() => setTab(t.id)} data-testid={`nav-${t.id}`}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors ${tab === t.id ? "text-ink" : "text-ink3"}`}>
            <t.icon size={22} strokeWidth={tab === t.id ? 2.2 : 1.8} />
            <span className={`text-[11px] ${tab === t.id ? "font-semibold" : "font-medium"}`}>{t.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
