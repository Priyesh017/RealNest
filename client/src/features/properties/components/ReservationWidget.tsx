import { Calendar, ShoppingBag, Loader2, Mail, Phone } from 'lucide-react';
import { Property, User } from '../../../lib/types';
import { formatPrice } from '../../../lib/formatters';

interface ReservationWidgetProps {
  property: Property;
  user: User | null;
  isAuthenticated: boolean;
  startDate: string;
  setStartDate: (val: string) => void;
  endDate: string;
  setEndDate: (val: string) => void;
  handleDirectReserve: () => void;
  handleAddToCart: () => void;
  reservePending: boolean;
  cartPending: boolean;
}

export function ReservationWidget({
  property,
  user,
  isAuthenticated,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  handleDirectReserve,
  handleAddToCart,
  reservePending,
  cartPending,
}: ReservationWidgetProps) {
  const isCustomer = !isAuthenticated || user?.role === 'CUSTOMER';

  return (
    <div className="lg:col-span-1">
      <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200 sticky top-28 flex flex-col gap-6">
        <div className="flex items-baseline justify-between">
          <div>
            <span className="text-2xl md:text-3xl font-bold text-slate-900 font-heading">
              {formatPrice(property.price)}
            </span>
            {property.type === 'RENT' && (
              <span className="text-slate-500 text-sm font-normal"> / month</span>
            )}
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              property.type === 'SALE'
                ? 'bg-blue-100 text-blue-800'
                : 'bg-purple-100 text-purple-800'
            }`}
          >
            For {property.type}
          </span>
        </div>

        {/* Holding Dates Picker */}
        {isCustomer && (
          <div className="border border-slate-300 rounded-xl overflow-hidden text-slate-700 text-xs font-bold divide-y divide-slate-300">
            <div className="grid grid-cols-2 divide-x divide-slate-300">
              <div className="p-3">
                <label className="uppercase tracking-wide text-[9px] text-slate-500 mb-1 block">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-transparent text-sm focus:outline-none font-bold text-slate-700 cursor-pointer"
                />
              </div>
              <div className="p-3">
                <label className="uppercase tracking-wide text-[9px] text-slate-500 mb-1 block">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-transparent text-sm focus:outline-none font-bold text-slate-700 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* Actions for Customers / Guest */}
        {isCustomer ? (
          <div className="flex flex-col gap-3">
            <button
              onClick={handleDirectReserve}
              disabled={reservePending}
              className="w-full bg-[#FF385C] hover:bg-[#e0314f] text-white font-bold py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2 text-base shadow-lg shadow-rose-500/25 disabled:opacity-50 cursor-pointer"
            >
              {reservePending ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Calendar size={18} />
              )}
              Reserve Immediately
            </button>
            <button
              onClick={handleAddToCart}
              disabled={cartPending}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2 text-base shadow-md disabled:opacity-50 cursor-pointer"
            >
              {cartPending ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <ShoppingBag size={18} />
              )}
              Add to Booking Cart
            </button>
          </div>
        ) : (
          /* Seller or Admin View: display only direct contact information */
          <div className="border border-slate-300 rounded-xl overflow-hidden text-slate-700 text-[13px] font-bold">
            <div className="p-3 border-b border-slate-300 bg-slate-50 text-center">
              <div className="uppercase tracking-wide text-[9px] text-slate-500 mb-0.5">
                Lister Details
              </div>
              <div className="text-[14px] text-slate-700">
                You are logged in as {user?.role.toLowerCase()}
              </div>
            </div>
            <div className="grid grid-cols-1 divide-y divide-slate-300">
              <div className="p-3 min-w-0">
                <div className="uppercase tracking-wide text-[9px] text-slate-500 mb-0.5">
                  Representative
                </div>
                <div className="text-[14px] font-bold text-slate-700">
                  {property.contactName || 'N/A'}
                </div>
              </div>
              <div className="p-3">
                <div className="uppercase tracking-wide text-[9px] text-slate-500 mb-0.5">
                  Email
                </div>
                <div className="truncate text-[14px] text-slate-700">
                  {property.contactEmail || 'N/A'}
                </div>
              </div>
              <div className="p-3">
                <div className="uppercase tracking-wide text-[9px] text-slate-500 mb-0.5">
                  Phone
                </div>
                <div className="text-[14px] text-slate-700">
                  {property.contactPhone || 'N/A'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Direct Contact Options for Customers */}
        {isCustomer && (
          <div className="border-t pt-4 mt-2 flex flex-col gap-2">
            <div className="text-center font-bold text-xs text-slate-400 uppercase tracking-wide">
              Or Contact Direct
            </div>
            <a
              href={
                property.contactEmail
                  ? `mailto:${property.contactEmail}?subject=Inquiry: ${encodeURIComponent(property.title)}`
                  : '#'
              }
              className="w-full text-slate-700 hover:bg-slate-100 py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 text-sm font-semibold border border-slate-200"
            >
              <Mail size={16} />
              Send Email Inquiry
            </a>
            {property.contactPhone && (
              <a
                href={`tel:${property.contactPhone}`}
                className="w-full text-slate-700 hover:bg-slate-100 py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 text-sm font-semibold border border-slate-200"
              >
                <Phone size={16} />
                Call Representative
              </a>
            )}
          </div>
        )}

        <div className="text-center">
          <p className="text-xs text-slate-400">
            All reservations are subject to seller approval.
          </p>
        </div>
      </div>
    </div>
  );
}
