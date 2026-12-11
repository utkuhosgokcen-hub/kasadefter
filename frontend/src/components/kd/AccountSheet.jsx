import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { useKD } from "@/lib/store";
import { ACCOUNT_TYPES, balances, parseAmount } from "@/lib/kd";
import { Sheet, Field, inputCls, Chip, PrimaryBtn, GhostBtn } from "./Base";

export function AccountSheet({ account, onClose }) {
  const { data, actions, money } = useKD();
  const [f, setF] = useState({ name: "", type: "cash", opening: "" });
  useEffect(() => { if (account) setF({ name: account.name, type: account.type, opening: account.opening ? String(account.opening).replace(".", ",") : "" }); }, [account]);
  if (!account) return <Sheet open={false} />;
  const used = data.txs.some((t) => t.accountId === account.id || t.toAccountId === account.id);
  const save = () => {
    if (!f.name.trim()) return toast.error("Kasaya bir ad ver");
    actions.saveAccount({ id: account.id, name: f.name.trim(), type: f.type, opening: parseAmount(f.opening) });
    onClose();
  };
  const del = () => {
    if (used) return toast.error("Bu kasada kayıtlar var. Önce kayıtları başka kasaya taşı ya da sil.");
    if (data.accounts.length <= 1) return toast.error("En az bir kasa kalmalı");
    actions.deleteAccount(account.id);
    onClose();
  };
  return (
    <Sheet open={!!account} onClose={onClose} title={account.isNew ? "Yeni kasa" : "Kasayı düzenle"} testid="account-sheet">
      {!account.isNew && (
        <div className="rounded-2xl bg-subtle px-4 py-3 flex justify-between text-sm mb-4">
          <span className="text-ink2">Güncel bakiye</span>
          <span className="font-semibold tabular-nums">{money(balances(data)[account.id] || 0)}</span>
        </div>
      )}
      <div className="space-y-4">
        <Field label="Kasa adı"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Örn. Yedek Cep" data-testid="account-name-input" /></Field>
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink3 mb-1.5">Tür</div>
          <div className="flex flex-wrap gap-2">
            {ACCOUNT_TYPES.map((t) => <Chip key={t.id} active={f.type === t.id} onClick={() => setF({ ...f, type: t.id })} testid={`account-type-${t.id}`}>{t.label}</Chip>)}
          </div>
        </div>
        <Field label="Açılış bakiyesi"><input className={`${inputCls} tabular-nums`} inputMode="decimal" value={f.opening} onChange={(e) => setF({ ...f, opening: e.target.value })} placeholder="0" data-testid="account-opening-input" /></Field>
        <p className="text-xs text-ink3 -mt-2">Bu kasada başlangıçta ne kadar para vardı? Sonraki tüm hareketler bunun üzerine işlenir.</p>
      </div>
      <div className="mt-6 flex gap-2">
        {!account.isNew && <GhostBtn onClick={del} className="h-14 w-14 px-0 text-exp" data-testid="account-delete-btn" aria-label="Sil"><Trash2 size={18} /></GhostBtn>}
        <PrimaryBtn onClick={save} data-testid="account-save-btn">Kaydet</PrimaryBtn>
      </div>
    </Sheet>
  );
}
