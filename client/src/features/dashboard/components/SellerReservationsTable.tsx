import { Link } from '@tanstack/react-router';
import { User, Mail, Calendar, Check, X } from 'lucide-react';
import { Reservation } from '../../../lib/types';
import { formatPrice, formatDate } from '../../../lib/formatters';
import { Badge } from '../../../components/ui/badge';
import { EmptyState } from '../../../components/ui/EmptyState';

interface SellerReservationsTableProps {
  reservations: Reservation[];
  handleApprove: (id: string) => void;
  handleReject: (id: string) => void;
  actionPending: boolean;
}

export function SellerReservationsTable({
  reservations,
  handleApprove,
  handleReject,
  actionPending,
}: SellerReservationsTableProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-150 overflow-hidden">
      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <h3 className="font-bold text-slate-800 text-lg">Received Reservations</h3>
        <p className="text-xs text-slate-400">
          Approve or reject customer holding requests
        </p>
      </div>

      {reservations.length === 0 ? (
        <div className="p-12 text-center">
          <EmptyState
            heading="No Reservations Received"
            subtitle="Once customers reserve your properties for holding/viewing periods, they will show up here."
          />
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {reservations.map((res) => (
            <div
              key={res.id}
              className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-slate-50/20 transition-all"
            >
              {/* Left: Property & Customer info */}
              <div className="flex flex-col sm:flex-row gap-5">
                <div className="w-24 aspect-video bg-slate-100 rounded-lg overflow-hidden shrink-0 border border-slate-150">
                  <img
                    src={
                      res.property.primaryImageUrl ||
                      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=150&q=80'
                    }
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <Link
                    to="/properties/$id"
                    params={{ id: res.property.id }}
                    className="font-bold text-slate-800 hover:text-rose-500 text-base line-clamp-1"
                  >
                    {res.property.title}
                  </Link>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1 font-semibold">
                    <span>{res.property.location}</span>
                    <span>·</span>
                    <span>{formatPrice(res.property.price)}</span>
                  </div>

                  {/* Customer Details Box */}
                  <div className="mt-3 flex flex-wrap items-center gap-4 bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-600 font-bold">
                      <User size={13} className="text-slate-400" />
                      <span>{res.customer.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500 font-semibold">
                      <Mail size={13} className="text-slate-400" />
                      <span>{res.customer.email}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Booking Dates & Status/Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center md:justify-end gap-6 shrink-0">
                {/* Dates */}
                <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-500">
                  <Calendar size={16} className="text-slate-400" />
                  <div className="flex flex-col">
                    <span className="text-[9px] uppercase text-slate-400 block font-bold">
                      Holding Period
                    </span>
                    <span>
                      {formatDate(res.startDate)} to {formatDate(res.endDate)}
                    </span>
                  </div>
                </div>

                {/* Status / Buttons */}
                <div className="flex items-center gap-3">
                  {res.status === 'PENDING' ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(res.id)}
                        disabled={actionPending}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs flex items-center gap-1 transition-all shadow-sm disabled:opacity-50"
                      >
                        <Check size={14} strokeWidth={3} />
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(res.id)}
                        disabled={actionPending}
                        className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 font-bold rounded-lg text-xs flex items-center gap-1 transition-all disabled:opacity-50"
                      >
                        <X size={14} strokeWidth={3} />
                        Reject
                      </button>
                    </div>
                  ) : (
                    <Badge
                      variant="secondary"
                      className={
                        res.status === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-700 border-transparent font-bold px-3 py-1 text-xs'
                          : 'bg-rose-50 text-rose-700 border-transparent font-bold px-3 py-1 text-xs'
                      }
                    >
                      {res.status}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
