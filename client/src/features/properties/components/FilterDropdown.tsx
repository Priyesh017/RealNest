import { useState, useRef, useEffect, ReactNode } from "react";
import { ChevronDown } from "lucide-react";

interface FilterDropdownProps {
  label: string;
  icon: ReactNode;
  active?: boolean;
  children: ReactNode | ((onClose: () => void) => ReactNode);
}

export function FilterDropdown({
  label,
  icon,
  active,
  children,
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const close = () => setOpen(false);

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
          active
            ? "bg-slate-900 text-white border-slate-900 shadow-sm"
            : "bg-white text-slate-700 border-slate-200 hover:border-slate-400 hover:bg-slate-50"
        }`}
      >
        {icon}
        <span>{label}</span>
        <ChevronDown
          size={13}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
        {active && (
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 ml-0.5 shrink-0" />
        )}
      </button>
      {open && (
        <div className="absolute top-full mt-2 left-0 z-50 bg-white rounded-2xl shadow-2xl border border-slate-100 p-1 min-w-[210px] animate-fadeIn">
          {typeof children === "function" ? children(close) : children}
        </div>
      )}
    </div>
  );
}
