import {
  ShoppingBasket, Coffee, Bus, Receipt, House, HeartPulse, Shirt, Ticket, Sofa, Smartphone,
  GraduationCap, HandCoins, Handshake, CircleDashed, Briefcase, Wallet, Tag, Gift, Landmark,
  Banknote, CreditCard, PiggyBank,
} from "lucide-react";

export const EXPENSE_CATS = [
  { id: "Market", icon: ShoppingBasket, color: "#9DB88A" },
  { id: "Yemek & Kahve", icon: Coffee, color: "#D29A64" },
  { id: "Ulaşım", icon: Bus, color: "#7FA6C2" },
  { id: "Fatura", icon: Receipt, color: "#B8987F" },
  { id: "Kira", icon: House, color: "#9C97C4" },
  { id: "Sağlık", icon: HeartPulse, color: "#E08C80" },
  { id: "Giyim", icon: Shirt, color: "#C29ABC" },
  { id: "Eğlence", icon: Ticket, color: "#E0B04F" },
  { id: "Ev", icon: Sofa, color: "#97AFA2" },
  { id: "Abonelik", icon: Smartphone, color: "#8AA6CC" },
  { id: "Eğitim", icon: GraduationCap, color: "#B5B27A" },
  { id: "Borç Ödemesi", icon: HandCoins, color: "#7FAECB" },
  { id: "Borç Verildi", icon: Handshake, color: "#8FBCD4" },
  { id: "Diğer", icon: CircleDashed, color: "#9CA3AF" },
];

export const INCOME_CATS = [
  { id: "Maaş", icon: Briefcase, color: "#5FB98A" },
  { id: "Ek Gelir", icon: Wallet, color: "#7CC59E" },
  { id: "Satış", icon: Tag, color: "#8FCBA6" },
  { id: "Hediye", icon: Gift, color: "#A8C98E" },
  { id: "Alacak Tahsilatı", icon: HandCoins, color: "#7FAECB" },
  { id: "Borç Alındı", icon: Landmark, color: "#8FBCD4" },
  { id: "Diğer Gelir", icon: CircleDashed, color: "#9CA3AF" },
];

export const PICKABLE_EXPENSE = EXPENSE_CATS.filter((c) => !c.id.startsWith("Borç"));
export const PICKABLE_INCOME = INCOME_CATS.filter((c) => !["Alacak Tahsilatı", "Borç Alındı"].includes(c.id));

export const getCat = (name) =>
  EXPENSE_CATS.find((c) => c.id === name) || INCOME_CATS.find((c) => c.id === name) || { id: name, icon: CircleDashed, color: "#9CA3AF" };

export const ACCOUNT_TYPES = [
  { id: "cash", label: "Nakit", icon: Banknote },
  { id: "bank", label: "Banka / Kart", icon: CreditCard },
  { id: "pocket", label: "Cep / Yedek", icon: Wallet },
  { id: "savings", label: "Birikim", icon: PiggyBank },
];
export const accountIcon = (type) => (ACCOUNT_TYPES.find((t) => t.id === type) || ACCOUNT_TYPES[0]).icon;

export const MICRO_PRESETS = [
  { label: "Kahve", amount: 65, category: "Yemek & Kahve" },
  { label: "Simit", amount: 20, category: "Yemek & Kahve" },
  { label: "Otobüs", amount: 35, category: "Ulaşım" },
  { label: "Öğle yemeği", amount: 180, category: "Yemek & Kahve" },
  { label: "Su / Ekmek", amount: 30, category: "Market" },
  { label: "Market", amount: 250, category: "Market" },
];

export const CURRENCIES = [
  { id: "TRY", symbol: "₺", label: "Türk Lirası" },
  { id: "EUR", symbol: "€", label: "Euro" },
  { id: "USD", symbol: "$", label: "Dolar" },
];
export const currencySymbol = (id) => (CURRENCIES.find((c) => c.id === id) || CURRENCIES[0]).symbol;

export const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const MONTHS_SHORT = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const DAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = (n) => String(n).padStart(2, "0");
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseISO = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
export const todayISO = () => toISO(new Date());
export const addDays = (iso, n) => { const d = parseISO(iso); d.setDate(d.getDate() + n); return toISO(d); };
export const isWeekend = (iso) => [0, 6].includes(parseISO(iso).getDay());

export const periodOf = (iso, start) => {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1 - (d < start ? 1 : 0), 1);
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`;
};
export const shiftPeriod = (key, delta) => {
  const [y, m] = key.split("-").map(Number);
  const dt = new Date(y, m - 1 + delta, 1);
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`;
};
export const periodRange = (key, start) => {
  const [y, m] = key.split("-").map(Number);
  return { from: toISO(new Date(y, m - 1, start)), to: toISO(new Date(y, m, start)) };
};
export const periodLabel = (key) => { const [y, m] = key.split("-").map(Number); return `${MONTHS[m - 1]} ${y}`; };
export const shortDate = (iso) => { const d = parseISO(iso); return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`; };
export const rangeLabel = (key, start) => { const { from, to } = periodRange(key, start); return `${shortDate(from)} – ${shortDate(addDays(to, -1))}`; };
export const dayLabel = (iso) => {
  const t = todayISO();
  if (iso === t) return "Bugün";
  if (iso === addDays(t, -1)) return "Dün";
  const d = parseISO(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${DAYS[d.getDay()]}`;
};

export const parseAmount = (s) => {
  let v = String(s ?? "").trim().replace(/\s/g, "");
  if (v.includes(",")) v = v.replace(/\./g, "").replace(",", ".");
  const n = parseFloat(v);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
};
export const extractTags = (s) =>
  Array.from(new Set((String(s || "").match(/#[\p{L}\d_]+/gu) || []).map((t) => t.slice(1).toLocaleLowerCase("tr"))));

export const formatMoney = (n, cur) => {
  const v = Math.round(Math.abs(n || 0) * 100) / 100;
  const frac = Number.isInteger(v) ? 0 : 2;
  return new Intl.NumberFormat("tr-TR", { style: "currency", currency: cur, minimumFractionDigits: frac, maximumFractionDigits: frac }).format(v);
};

export const defaultSettings = () => ({ currency: "TRY", monthStart: 1, dailyLimit: 0, catLimits: {}, privacy: false, splash: true });
export const emptyData = () => ({
  version: 1,
  accounts: [
    { id: "nakit", name: "Nakit Kasa", type: "cash", opening: 0 },
    { id: "banka", name: "Banka / Kart", type: "bank", opening: 0 },
  ],
  txs: [],
  debts: [],
  templates: [],
  settings: defaultSettings(),
});

export const balances = (data) => {
  const b = {};
  data.accounts.forEach((a) => (b[a.id] = Number(a.opening) || 0));
  data.txs.forEach((t) => {
    if (t.type === "income") b[t.accountId] = (b[t.accountId] || 0) + t.amount;
    else if (t.type === "expense") b[t.accountId] = (b[t.accountId] || 0) - t.amount;
    else {
      b[t.accountId] = (b[t.accountId] || 0) - t.amount;
      b[t.toAccountId] = (b[t.toAccountId] || 0) + t.amount;
    }
  });
  return b;
};

export const debtPaid = (d) => d.payments.reduce((s, p) => s + p.amount, 0);
export const debtRemaining = (d) => Math.max(0, Math.round((d.total - debtPaid(d)) * 100) / 100);
export const debtStatus = (d) => {
  if (debtRemaining(d) <= 0) return "settled";
  if (d.due && d.due < todayISO()) return "overdue";
  return d.payments.length ? "partial" : "open";
};
export const openDebtTotal = (data, kind) =>
  data.debts.filter((d) => d.kind === kind).reduce((s, d) => s + debtRemaining(d), 0);

export const templateLogged = (data, tpl, key) =>
  data.txs.some((t) => t.templateId === tpl.id && periodOf(t.date, data.settings.monthStart) === key);
export const pendingTemplates = (data, key) => data.templates.filter((t) => !templateLogged(data, t, key));

export const sortTxs = (txs) => [...txs].sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1));

export const periodStats = (data, key) => {
  const { from, to } = periodRange(key, data.settings.monthStart);
  const txs = data.txs.filter((t) => t.date >= from && t.date < to);
  const s = { from, to, txs, income: 0, expense: 0, transfer: 0, transferCount: 0, weekday: 0, weekend: 0, debtPay: 0, byDay: {} };
  const cats = {}, incCats = {};
  txs.forEach((t) => {
    if (t.type === "transfer") { s.transfer += t.amount; s.transferCount += 1; return; }
    const bucket = t.type === "income" ? incCats : cats;
    bucket[t.category] = bucket[t.category] || { name: t.category, amount: 0, count: 0 };
    bucket[t.category].amount += t.amount;
    bucket[t.category].count += 1;
    if (t.type === "income") { s.income += t.amount; return; }
    s.expense += t.amount;
    if (t.debtId) s.debtPay += t.amount;
    if (isWeekend(t.date)) s.weekend += t.amount; else s.weekday += t.amount;
    s.byDay[t.date] = (s.byDay[t.date] || 0) + t.amount;
  });
  s.net = s.income - s.expense;
  s.cats = Object.values(cats).sort((a, b) => b.amount - a.amount);
  s.incomeCats = Object.values(incCats).sort((a, b) => b.amount - a.amount);
  let wd = 0, we = 0;
  const end = to < addDays(todayISO(), 1) ? to : addDays(todayISO(), 1);
  for (let d = from; d < end; d = addDays(d, 1)) isWeekend(d) ? we++ : wd++;
  s.weekdayDays = wd; s.weekendDays = we;
  return s;
};

export const toCSV = (data) => {
  const acc = Object.fromEntries(data.accounts.map((a) => [a.id, a.name]));
  const type = { income: "Gelir", expense: "Gider", transfer: "Virman" };
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [["Tarih", "Tür", "Tutar", "Kasa", "Hedef Kasa", "Kategori", "Not", "Etiketler"]];
  sortTxs(data.txs).forEach((t) =>
    rows.push([t.date, type[t.type], String(t.amount).replace(".", ","), acc[t.accountId], acc[t.toAccountId] || "", t.category || "", t.note || "", (t.tags || []).map((x) => "#" + x).join(" ")])
  );
  return "\uFEFF" + rows.map((r) => r.map(esc).join(";")).join("\n");
};

export const download = (name, content, mime) => {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const sampleData = (settings) => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const today = todayISO();
  const ms = settings.monthStart;
  const cur = periodOf(today, ms);
  const prev = shiftPeriod(cur, -1);
  const txs = [];
  let c = 1;
  const add = (t) => txs.push({ id: uid() + c, createdAt: Date.now() - 100000 + c++, tags: [], note: "", ...t });
  const tpls = [
    { id: "tpl-kira", name: "Ev kirası", amount: 15000, kind: "expense", category: "Kira", accountId: "banka", day: 5 },
    { id: "tpl-net", name: "İnternet", amount: 450, kind: "expense", category: "Abonelik", accountId: "banka", day: 10 },
    { id: "tpl-tel", name: "Telefon faturası", amount: 380, kind: "expense", category: "Fatura", accountId: "banka", day: 20 },
  ];
  const micro = [
    ["Kahve", 65, "Yemek & Kahve", "nakit", ["kahve"]], ["Simit", 20, "Yemek & Kahve", "nakit", []],
    ["Otobüs", 35, "Ulaşım", "nakit", []], ["Öğle yemeği", 180, "Yemek & Kahve", "banka", ["iş"]],
    ["Market alışverişi", 420, "Market", "banka", ["market"]], ["Su / Ekmek", 30, "Market", "nakit", []],
    ["Taksi", 160, "Ulaşım", "banka", []], ["Eczane", 140, "Sağlık", "banka", []],
    ["Sinema", 220, "Eğlence", "banka", ["hafta-sonu"]], ["Akşam yemeği", 650, "Yemek & Kahve", "banka", ["dışarıda"]],
  ];
  [prev, cur].forEach((key) => {
    const { from, to } = periodRange(key, ms);
    if (from > today) return;
    add({ type: "income", amount: 42000, accountId: "banka", category: "Maaş", date: from, note: "Aylık maaş" });
    add({ type: "transfer", amount: 2000, accountId: "banka", toAccountId: "nakit", category: "Virman", date: addDays(from, 1), note: "ATM'den nakit" });
    tpls.forEach((t) => {
      const d = addDays(from, t.day - 1);
      if (d <= today && d < to) add({ type: "expense", amount: t.amount, accountId: t.accountId, category: t.category, date: d, note: t.name, templateId: t.id });
    });
    for (let d = from; d < to && d <= today; d = addDays(d, 1)) {
      const n = isWeekend(d) ? 2 : 1 + Math.floor(rnd() * 2);
      for (let i = 0; i < n; i++) {
        const m = micro[Math.floor(rnd() * (isWeekend(d) ? micro.length : 8))];
        add({ type: "expense", amount: m[1], note: m[0], category: m[2], accountId: m[3], tags: m[4], date: d });
      }
    }
    if (addDays(from, 12) <= today) add({ type: "income", amount: 3500, accountId: "banka", category: "Ek Gelir", date: addDays(from, 12), note: "Serbest iş #proje", tags: ["proje"] });
  });
  const prevFrom = periodRange(prev, ms).from;
  const p1 = uid() + "p1", p2 = uid() + "p2";
  add({ type: "expense", amount: 2000, accountId: "banka", category: "Borç Ödemesi", date: addDays(prevFrom, 15), note: "Ahmet abi", debtId: "debt-ahmet", id: p1 });
  add({ type: "income", amount: 500, accountId: "nakit", category: "Alacak Tahsilatı", date: addDays(prevFrom, 20), note: "Selin", debtId: "debt-selin", id: p2 });
  return {
    version: 1,
    accounts: [
      { id: "nakit", name: "Nakit Kasa", type: "cash", opening: 1500 },
      { id: "banka", name: "Banka / Kart", type: "bank", opening: 12000 },
      { id: "cep", name: "Yedek Cep", type: "pocket", opening: 400 },
    ],
    txs,
    debts: [
      { id: "debt-ahmet", kind: "borc", person: "Ahmet abi", total: 6000, due: addDays(today, 25), note: "Araba tamiri için", createdAt: Date.now() - 5000, payments: [{ id: uid(), amount: 2000, date: addDays(prevFrom, 15), accountId: "banka", txId: p1 }] },
      { id: "debt-selin", kind: "alacak", person: "Selin", total: 1500, due: addDays(today, -3), note: "Konser bileti", createdAt: Date.now() - 4000, payments: [{ id: uid(), amount: 500, date: addDays(prevFrom, 20), accountId: "nakit", txId: p2 }] },
      { id: "debt-kart", kind: "borc", person: "Kredi kartı ekstresi", total: 4200, due: addDays(today, 8), note: "Asgari tutar yeterli değil, tamamı", createdAt: Date.now() - 3000, payments: [] },
    ],
    templates: tpls,
    settings: { ...settings, dailyLimit: settings.dailyLimit || 750, catLimits: Object.keys(settings.catLimits || {}).length ? settings.catLimits : { "Yemek & Kahve": 6000, "Eğlence": 1500 } },
  };
};

export const dayOrd = (n) => {
  const last = n % 10;
  const s = last === 0 ? (n === 10 ? "u" : n === 20 ? "si" : "ı") : { 1: "i", 2: "si", 3: "ü", 4: "ü", 5: "i", 6: "sı", 7: "si", 8: "i", 9: "u" }[last];
  return `${n}'${s}`;
};
