import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const LogoMark = ({ size = 34, draw = false }) => {
  const line = (props) => (draw
    ? <motion.path initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: props.delay, ease: "easeOut" }} {...props} delay={undefined} />
    : <path {...props} delay={undefined} />);
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" className="shrink-0">
      <rect width="64" height="64" rx="15" fill="#111214" stroke="#34373E" strokeWidth="1.5" />
      <g fill="none" stroke="#F2F3F5" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round">
        {line({ d: "M21.5 13h17.5a4.3 4.3 0 0 1 4.3 4.3v29.4a4.3 4.3 0 0 1-4.3 4.3h-17.5a4.3 4.3 0 0 1-4.3-4.3v-29.4a4.3 4.3 0 0 1 4.3-4.3z", delay: 0 })}
        {line({ d: "M23 13.6v36.8", delay: 0.15 })}
        {line({ d: "M28.3 25h12.4", delay: 0.3 })}
        {line({ d: "M28.3 31.5h12.4", delay: 0.4 })}
        {line({ d: "M28.3 38h7.4", delay: 0.5, stroke: "#5FB98A" })}
      </g>
    </svg>
  );
};

export function Sheet({ open, onClose, title, children, testid }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button aria-label="Kapat" className="absolute inset-0 w-full bg-black/55" onClick={onClose} data-testid={`${testid}-overlay`} />
          <motion.div
            data-testid={testid}
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 340 }}
            className="absolute bottom-0 inset-x-0 mx-auto w-full max-w-[440px] bg-paper rounded-t-[28px] max-h-[92dvh] flex flex-col shadow-[0_-12px_40px_rgba(0,0,0,0.35)] border-t border-line"
          >
            <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line2" />
            <div className="flex items-center justify-between px-5 pt-2 pb-2">
              <h2 className="font-serif text-xl font-semibold text-ink">{title}</h2>
              <button onClick={onClose} className="h-11 w-11 -mr-2 grid place-items-center rounded-full text-ink2 active:bg-subtle" data-testid={`${testid}-close`} aria-label="Kapat">
                <X size={22} />
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain px-5 pb-[calc(env(safe-area-inset-bottom)+20px)]">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const Label = ({ children, className = "" }) => (
  <div className={`text-[11px] font-semibold uppercase tracking-[0.14em] text-ink3 ${className}`}>{children}</div>
);

export const Chip = ({ active, onClick, children, testid, tone = "ink", className = "" }) => {
  const on = { ink: "bg-ink text-paper border-ink", inc: "bg-inc text-[#111214] border-inc", exp: "bg-exp text-[#111214] border-exp", trf: "bg-trf text-[#111214] border-trf" }[tone];
  return (
    <button type="button" onClick={onClick} data-testid={testid}
      className={`h-10 px-3.5 rounded-full border text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 active:scale-[0.97] ${active ? on : "bg-card text-ink2 border-line2"} ${className}`}>
      {children}
    </button>
  );
};

export const Field = ({ label, children }) => (
  <label className="block">
    <Label className="mb-1.5">{label}</Label>
    {children}
  </label>
);

export const inputCls = "w-full h-12 rounded-2xl border border-line2 bg-card px-4 text-base text-ink placeholder:text-ink3 outline-none focus:border-ink/40 focus:ring-2 focus:ring-ink/5";

export const PrimaryBtn = ({ children, className = "", ...p }) => (
  <button {...p} className={`h-14 w-full rounded-2xl bg-ink text-paper font-semibold text-base active:scale-[0.99] transition-transform disabled:opacity-40 ${className}`}>{children}</button>
);
export const GhostBtn = ({ children, className = "", ...p }) => (
  <button {...p} className={`h-12 rounded-2xl border border-line2 bg-card text-ink font-medium text-sm px-4 inline-flex items-center justify-center gap-2 active:bg-subtle transition-colors ${className}`}>{children}</button>
);

export const Bar = ({ value, color = "#F2F3F5", className = "" }) => (
  <div className={`h-2 w-full rounded-full bg-subtle overflow-hidden ${className}`}>
    <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }} />
  </div>
);

export const Card = ({ children, className = "", ...p }) => (
  <div {...p} className={cn("rounded-3xl bg-card border border-line shadow-[0_1px_2px_rgba(0,0,0,0.2)]", className)}>{children}</div>
);

export const CatIcon = ({ cat, size = 40 }) => {
  const Icon = cat.icon;
  return (
    <div className="grid place-items-center rounded-2xl shrink-0" style={{ width: size, height: size, background: `${cat.color}22`, color: cat.color }}>
      <Icon size={size * 0.48} strokeWidth={1.9} />
    </div>
  );
};

export const SegTabs = ({ value, onChange, items, testid }) => (
  <div className="grid gap-1 p-1 rounded-2xl bg-subtle" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` }}>
    {items.map((it) => (
      <button key={it.id} type="button" onClick={() => onChange(it.id)} data-testid={`${testid}-${it.id}`}
        className={`h-11 rounded-xl text-sm font-semibold transition-colors duration-150 ${value === it.id ? "bg-card text-ink shadow-sm" : "text-ink3"}`}>
        <span style={value === it.id && it.color ? { color: it.color } : undefined}>{it.label}</span>
      </button>
    ))}
  </div>
);
