import { useState, useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { INDIAN_STATES_AND_CITIES } from "../constants/locationData";

interface NestedLocationSelectorProps {
  value: string;
  onSelect: (loc: string | undefined) => void;
  onClose?: () => void;
}

export function NestedLocationSelector({
  value,
  onSelect,
  onClose,
}: NestedLocationSelectorProps) {
  const [activeState, setActiveState] = useState("Maharashtra");
  const [typedInput, setTypedInput] = useState(value || "");

  useEffect(() => {
    setTypedInput(value || "");
  }, [value]);

  const handleApply = (loc?: string) => {
    onSelect(loc);
    if (onClose) onClose();
  };

  const activeCities =
    INDIAN_STATES_AND_CITIES.find((s) => s.state === activeState)?.cities || [];

  return (
    <div className="w-[320px] sm:w-[380px] p-3 text-left bg-white rounded-2xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleApply(typedInput.trim() || undefined);
        }}
        className="flex gap-2 mb-3"
      >
        <input
          type="text"
          placeholder="Type location or pick below..."
          value={typedInput}
          onChange={(e) => setTypedInput(e.target.value)}
          className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF385C]/30 text-slate-800 bg-slate-50 font-medium"
        />
        <button
          type="submit"
          className="bg-[#FF385C] hover:bg-[#e0314f] text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition-colors"
        >
          Go
        </button>
      </form>

      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">
        Explore States & Cities
      </div>
      <div className="flex border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-inner max-h-[220px]">
        {/* States list */}
        <div className="w-1/3 bg-slate-50 border-r border-slate-200 overflow-y-auto p-1 flex flex-col gap-0.5">
          {INDIAN_STATES_AND_CITIES.map((s) => (
            <button
              key={s.state}
              type="button"
              onClick={() => setActiveState(s.state)}
              className={`text-left px-2.5 py-2 text-xs font-bold rounded-xl transition-colors truncate ${
                activeState === s.state
                  ? "bg-white text-[#FF385C] shadow-sm border border-slate-200/60"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {s.state}
            </button>
          ))}
        </div>

        {/* Cities list */}
        <div className="w-2/3 p-2 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1 content-start">
          <button
            type="button"
            onClick={() => handleApply(activeState)}
            className="text-left px-2.5 py-1.5 text-xs font-extrabold text-[#FF385C] bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors col-span-full truncate flex items-center justify-between"
          >
            <span>All {activeState}</span>
            <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-[#FF385C]/10 rounded">
              State
            </span>
          </button>
          {activeCities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => handleApply(city)}
              className={`text-left px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors truncate ${
                value === city
                  ? "bg-slate-900 text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {value && (
        <button
          type="button"
          onClick={() => {
            setTypedInput("");
            handleApply(undefined);
          }}
          className="mt-2 w-full text-xs text-slate-400 hover:text-slate-600 font-semibold flex items-center justify-center gap-1 py-1.5 rounded-xl hover:bg-slate-50 transition-colors"
        >
          <RotateCcw size={12} /> Clear Location Filter
        </button>
      )}
    </div>
  );
}
