import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Toaster } from "sonner";
import "@/App.css";
import { KDProvider, loadData } from "@/lib/store";
import { ProfilesProvider, useProfiles, loadProfiles } from "@/lib/profiles";
import { Splash, Header, BottomNav, Welcome } from "@/components/kd/Shell";
import { AddSheet } from "@/components/kd/AddSheet";
import KasaView from "@/components/kd/KasaView";
import DebtsView from "@/components/kd/DebtsView";
import SummaryView from "@/components/kd/SummaryView";
import SettingsView from "@/components/kd/SettingsView";

function Main() {
  const [tab, setTab] = useState("kasa");
  const [sheet, setSheet] = useState({ open: false, editTx: null, type: "expense" });
  const openAdd = (type = "expense") => setSheet({ open: true, editTx: null, type });
  const changeTab = (t) => { setTab(t); window.scrollTo({ top: 0 }); };
  return (
    <div className="min-h-[100dvh] w-full max-w-[440px] mx-auto overflow-x-hidden bg-paper relative">
      <Header tab={tab} />
      <main className="pb-[calc(env(safe-area-inset-bottom)+104px)]">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            {tab === "kasa" && <KasaView onAdd={() => openAdd()} onEdit={(t) => setSheet({ open: true, editTx: t, type: t.type })} onTransfer={() => openAdd("transfer")} />}
            {tab === "borc" && <DebtsView />}
            {tab === "ozet" && <SummaryView />}
            {tab === "ayarlar" && <SettingsView />}
          </motion.div>
        </AnimatePresence>
      </main>
      <BottomNav tab={tab} setTab={changeTab} onAdd={() => openAdd()} />
      <AddSheet open={sheet.open} editTx={sheet.editTx} initialType={sheet.type} onClose={() => setSheet((s) => ({ ...s, open: false }))} />
    </div>
  );
}

function Root() {
  const { active, addProfile } = useProfiles();
  const [splash, setSplash] = useState(() => { const p = loadProfiles(); return p.activeId ? loadData(p.activeId).settings.splash : false; });
  const done = useCallback(() => setSplash(false), []);
  if (!active) return <Welcome onDone={addProfile} />;
  return (
    <KDProvider key={active.id} profileId={active.id}>
      <Main />
      <AnimatePresence>{splash && <Splash onDone={done} name={active.name} />}</AnimatePresence>
    </KDProvider>
  );
}

export default function App() {
  return (
    <ProfilesProvider>
      <Root />
      <Toaster position="top-center" offset={{ top: "calc(env(safe-area-inset-top) + 12px)" }} mobileOffset={{ top: "calc(env(safe-area-inset-top) + 12px)" }} duration={3500}
        toastOptions={{ style: { background: "#2F3238", color: "#F2F3F5", border: "1px solid #3A3E45", borderRadius: 16, fontFamily: "Figtree, sans-serif" }, actionButtonStyle: { background: "#F2F3F5", color: "#111214", borderRadius: 10 } }} />
    </ProfilesProvider>
  );
}
