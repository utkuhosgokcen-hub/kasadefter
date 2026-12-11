import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, Trash2, UserPlus } from "lucide-react";
import { useProfiles } from "@/lib/profiles";
import { Sheet, inputCls, PrimaryBtn, Label, GhostBtn } from "./Base";

export const Initial = ({ name, active }) => (
  <div className={`h-10 w-10 rounded-full grid place-items-center font-semibold text-sm shrink-0 ${active ? "bg-ink text-paper" : "bg-subtle text-ink2"}`}>
    {(name || "?").trim().charAt(0).toLocaleUpperCase("tr")}
  </div>
);

export function RenameSheet({ open, onClose }) {
  const { active, renameProfile } = useProfiles();
  const [name, setName] = useState("");
  useEffect(() => { if (open) setName(active?.name || ""); }, [open, active]);
  const save = () => {
    if (!name.trim()) return toast.error("Ad boş olamaz");
    renameProfile(active.id, name.trim());
    toast("Kullanıcı adı güncellendi");
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title="Kullanıcı adını düzenle" testid="rename-sheet">
      <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} className={inputCls} data-testid="rename-input" />
      <p className="mt-2 text-xs text-ink3">Bu ad açılış ekranında ve üst başlıkta görünür.</p>
      <PrimaryBtn onClick={save} className="mt-5" data-testid="rename-save-btn">Kaydet</PrimaryBtn>
    </Sheet>
  );
}

export function ProfilesSheet({ open, onClose }) {
  const { profiles, activeId, addProfile, switchProfile, deleteProfile } = useProfiles();
  const [name, setName] = useState("");
  const [confirmDel, setConfirmDel] = useState(null);
  useEffect(() => { if (open) { setName(""); setConfirmDel(null); } }, [open]);
  const pick = (p) => {
    if (p.id === activeId) return onClose();
    onClose();
    switchProfile(p.id);
    window.scrollTo({ top: 0 });
    toast(`${p.name} profiline geçildi`);
  };
  const add = () => {
    if (!name.trim()) return toast.error("Yeni profil için bir ad yaz");
    onClose();
    addProfile(name.trim());
    window.scrollTo({ top: 0 });
    toast(`${name.trim()} profili oluşturuldu`);
  };
  const del = (p) => {
    if (confirmDel !== p.id) return setConfirmDel(p.id);
    deleteProfile(p.id);
    setConfirmDel(null);
    toast(`${p.name} profili silindi`);
  };
  return (
    <Sheet open={open} onClose={onClose} title="Profiller" testid="profiles-sheet">
      <p className="text-sm text-ink2 leading-relaxed">Her profilin kasaları, borçları ve ay sonu özetleri ayrı tutulur; birbirine karışmaz.</p>
      <div className="mt-4 rounded-3xl bg-card border border-line divide-y divide-line">
        {profiles.map((p) => (
          <div key={p.id} className="flex items-center gap-3 px-4 min-h-[64px]" data-testid={`profile-row-${p.id}`}>
            <button onClick={() => pick(p)} className="flex-1 min-w-0 flex items-center gap-3 py-3 text-left" data-testid={`profile-switch-${p.id}`}>
              <Initial name={p.name} active={p.id === activeId} />
              <div className="min-w-0">
                <div className="text-[15px] font-medium text-ink truncate">{p.name}</div>
                <div className="text-xs text-ink3">{p.id === activeId ? "Şu an açık" : "Geçmek için dokun"}</div>
              </div>
            </button>
            {p.id === activeId ? <Check size={18} className="text-inc" /> : (
              <button onClick={() => del(p)} data-testid={`profile-delete-${p.id}`}
                className={`h-10 rounded-full grid place-items-center text-sm font-medium transition-colors ${confirmDel === p.id ? "px-3 bg-expbg text-exp" : "w-10 text-ink3"}`}>
                {confirmDel === p.id ? "Emin misin? Sil" : <Trash2 size={16} />}
              </button>
            )}
          </div>
        ))}
      </div>
      {confirmDel && <p className="mt-2 text-xs text-exp">Bu profilin tüm kayıtları bu cihazdan kalıcı olarak silinir.</p>}
      <Label className="mt-6 mb-1.5">Yeni profil ekle</Label>
      <div className="flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Örn. abimin adı" className={inputCls} data-testid="new-profile-input" />
        <GhostBtn onClick={add} className="h-12 shrink-0" data-testid="new-profile-btn"><UserPlus size={16} /> Ekle</GhostBtn>
      </div>
    </Sheet>
  );
}
