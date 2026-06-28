import { useState } from "react";
import { X, MapPin, ShoppingBag } from "lucide-react";
import { PropertySummary } from "../../../lib/types";
import { AddToCartData } from "../../dashboard/cartApi";
import { formatPrice } from "../../../lib/formatters";

interface ReserveDialogProps {
  property: PropertySummary | null;
  onClose: () => void;
  onConfirm: (data: AddToCartData) => void;
  loading: boolean;
}

export function ReserveDialog({
  property,
  onClose,
  onConfirm,
  loading,
}: ReserveDialogProps) {
  const today = new Date().toISOString().split("T")[0];
  const defaultEnd = new Date(Date.now() + 30 * 86400000)
    .toISOString()
    .split("T")[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(defaultEnd);

  if (!property) return null;
  const isSale = property.type === "SALE";

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 relative animate-fadeIn">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-400"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {/* Property info */}
        <div className="mb-5">
          <span
            className={`inline-flex text-[10px] font-extrabold px-2.5 py-1 rounded-full mb-3 ${
              isSale
                ? "bg-blue-100 text-blue-700"
                : "bg-purple-100 text-purple-700"
            }`}
          >
            {isSale ? "FOR SALE" : "FOR RENT"}
          </span>
          <h3 className="font-extrabold text-slate-900 text-lg leading-snug">
            {property.title}
          </h3>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-1">
            <MapPin size={12} className="text-slate-300" />
            {property.location}
          </p>
          <p className="text-[#FF385C] font-extrabold text-2xl mt-2">
            {formatPrice(property.price)}
            {isSale ? (
              ""
            ) : (
              <span className="text-sm font-semibold text-slate-400">/mo</span>
            )}
          </p>
        </div>

        {/* Info box */}
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-3.5 mb-5 text-xs text-amber-800 leading-relaxed">
          <strong className="block mb-0.5">
            💡 What is a Holding Reservation?
          </strong>
          A ~2% refundable deposit secures this property for you during title
          verification.
          {isSale
            ? " Select your inspection visit dates below."
            : " Select your desired lease dates below."}
        </div>

        {/* Date pickers */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {isSale ? "Visit From" : "Move-In"}
            </label>
            <input
              type="date"
              min={today}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="form-input text-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {isSale ? "Visit To" : "Lease End"}
            </label>
            <input
              type="date"
              min={startDate}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="form-input text-sm"
            />
          </div>
        </div>

        {/* Actions */}
        <button
          disabled={loading || !startDate || !endDate}
          onClick={() =>
            onConfirm({ propertyId: property.id, startDate, endDate })
          }
          className="w-full bg-[#FF385C] hover:bg-[#e0314f] disabled:opacity-60 text-white font-extrabold py-3 rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 mb-2"
        >
          {loading ? (
            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            <ShoppingBag size={16} />
          )}
          Add to Booking Cart
        </button>
        <button
          onClick={onClose}
          className="w-full text-sm font-semibold text-slate-400 hover:text-slate-700 py-2 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
