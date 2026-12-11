import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { emptyData, defaultSettings, formatMoney, uid, sampleData, todayISO, debtRemaining } from "./kd";

import { dataKey } from "./profiles";

const normalize = (p) => ({
  ...emptyData(),
  ...p,
  accounts: Array.isArray(p.accounts) && p.accounts.length ? p.accounts : emptyData().accounts,
  txs: Array.isArray(p.txs) ? p.txs : [],
  debts: Array.isArray(p.debts) ? p.debts.map((d) => ({ payments: [], ...d })) : [],
  templates: Array.isArray(p.templates) ? p.templates : [],
  settings: { ...defaultSettings(), ...(p.settings || {}) },
});

export const loadData = (profileId) => {
  try {
    const raw = localStorage.getItem(dataKey(profileId));
    return raw ? normalize(JSON.parse(raw)) : emptyData();
  } catch {
    return emptyData();
  }
};

const KDContext = createContext(null);
export const useKD = () => useContext(KDContext);

const TX_MSG = { income: "Gelir eklendi", expense: "Gider eklendi", transfer: "Virman yapıldı" };

export function KDProvider({ profileId, children }) {
  const [data, setData] = useState(() => loadData(profileId));
  const ref = useRef(data);
  ref.current = data;

  useEffect(() => {
    localStorage.setItem(dataKey(profileId), JSON.stringify(data));
  }, [data, profileId]);

  const commit = useCallback((fn, msg, undoable = true) => {
    const snap = ref.current;
    setData((d) => fn(d));
    if (msg) {
      toast(msg, undoable ? { action: { label: "Geri al", onClick: () => { setData(snap); toast("Geri alındı"); } } } : undefined);
    }
  }, []);

  const actions = useMemo(() => ({
    saveTx: (tx) => commit((d) => {
      const exists = d.txs.some((t) => t.id === tx.id);
      const debts = tx.debtId ? d.debts.map((db) => (db.id !== tx.debtId ? db : {
        ...db, payments: db.payments.map((p) => (p.txId === tx.id ? { ...p, amount: tx.amount, date: tx.date, accountId: tx.accountId } : p)),
      })) : d.debts;
      return { ...d, debts, txs: exists ? d.txs.map((t) => (t.id === tx.id ? tx : t)) : [...d.txs, tx] };
    }, ref.current.txs.some((t) => t.id === tx.id) ? "Kayıt güncellendi" : TX_MSG[tx.type]),
    deleteTx: (id) => commit((d) => ({
      ...d,
      txs: d.txs.filter((t) => t.id !== id),
      debts: d.debts.map((db) => ({ ...db, payments: db.payments.filter((p) => p.txId !== id) })),
    }), "Kayıt silindi"),
    saveAccount: (acc) => commit((d) => {
      const exists = d.accounts.some((a) => a.id === acc.id);
      return { ...d, accounts: exists ? d.accounts.map((a) => (a.id === acc.id ? acc : a)) : [...d.accounts, acc] };
    }, ref.current.accounts.some((a) => a.id === acc.id) ? "Kasa güncellendi" : "Yeni kasa eklendi"),
    deleteAccount: (id) => commit((d) => ({ ...d, accounts: d.accounts.filter((a) => a.id !== id) }), "Kasa silindi"),
    saveDebt: (debt, opening) => commit((d) => {
      const exists = d.debts.some((x) => x.id === debt.id);
      const txs = opening ? [...d.txs, opening] : d.txs;
      return { ...d, txs, debts: exists ? d.debts.map((x) => (x.id === debt.id ? debt : x)) : [...d.debts, debt] };
    }, ref.current.debts.some((x) => x.id === debt.id) ? "Kayıt güncellendi" : debt.kind === "borc" ? "Borç eklendi" : "Alacak eklendi"),
    deleteDebt: (id) => commit((d) => ({ ...d, debts: d.debts.filter((x) => x.id !== id) }), "Kayıt silindi"),
    addPayment: (debt, { amount, date, accountId, reflect }) => {
      const txId = reflect ? uid() : null;
      const pay = { id: uid(), amount, date, accountId, txId };
      commit((d) => ({
        ...d,
        debts: d.debts.map((x) => (x.id === debt.id ? { ...x, payments: [...x.payments, pay] } : x)),
        txs: reflect ? [...d.txs, {
          id: txId, type: debt.kind === "borc" ? "expense" : "income", amount, accountId, date,
          category: debt.kind === "borc" ? "Borç Ödemesi" : "Alacak Tahsilatı", note: debt.person, tags: [], debtId: debt.id, createdAt: Date.now(),
        }] : d.txs,
      }), amount >= debtRemaining(debt) - 0.001
        ? (debt.kind === "borc" ? "Ödeme kaydedildi, borç kapandı" : "Tahsilat kaydedildi, alacak kapandı")
        : (debt.kind === "borc" ? "Kısmi ödeme kaydedildi" : "Kısmi tahsilat kaydedildi"));
    },
    deletePayment: (debtId, payId) => commit((d) => {
      const pay = d.debts.find((x) => x.id === debtId)?.payments.find((p) => p.id === payId);
      return {
        ...d,
        debts: d.debts.map((x) => (x.id === debtId ? { ...x, payments: x.payments.filter((p) => p.id !== payId) } : x)),
        txs: pay?.txId ? d.txs.filter((t) => t.id !== pay.txId) : d.txs,
      };
    }, "Ödeme silindi"),
    saveTemplate: (tpl) => commit((d) => {
      const exists = d.templates.some((x) => x.id === tpl.id);
      return { ...d, templates: exists ? d.templates.map((x) => (x.id === tpl.id ? tpl : x)) : [...d.templates, tpl] };
    }, "Sabit kalem kaydedildi"),
    deleteTemplate: (id) => commit((d) => ({ ...d, templates: d.templates.filter((x) => x.id !== id) }), "Sabit kalem silindi"),
    logTemplate: (tpl) => commit((d) => ({
      ...d,
      txs: [...d.txs, {
        id: uid(), type: tpl.kind, amount: tpl.amount, accountId: tpl.accountId, category: tpl.category,
        date: todayISO(), note: tpl.name, tags: [], templateId: tpl.id, createdAt: Date.now(),
      }],
    }), `${tpl.name} işlendi`),
    setSettings: (patch) => setData((d) => ({ ...d, settings: { ...d.settings, ...patch } })),
    importData: (obj) => commit(() => normalize(obj), "Yedek içe aktarıldı"),
    resetAll: () => commit((d) => ({ ...emptyData(), settings: { ...d.settings, catLimits: {}, dailyLimit: 0 } }), "Tüm veriler temizlendi"),
    loadSample: () => commit((d) => sampleData(d.settings), "Örnek veriler yüklendi"),
  }), [commit]);

  const { currency, privacy } = data.settings;
  const money = useCallback((n, opts = {}) => {
    const sign = opts.signed ? (n > 0.004 ? "+" : n < -0.004 ? "−" : "") : n < -0.004 ? "−" : "";
    if (privacy) return `${sign}•••• ${formatMoney(0, currency).replace(/[\d.,\s\u00a0]/g, "")}`;
    return sign + formatMoney(n, currency);
  }, [currency, privacy]);

  const value = useMemo(() => ({ data, actions, money }), [data, actions, money]);
  return <KDContext.Provider value={value}>{children}</KDContext.Provider>;
}
