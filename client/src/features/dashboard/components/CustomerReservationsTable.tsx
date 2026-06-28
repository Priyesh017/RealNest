import { Link } from '@tanstack/react-router';
import { Calendar } from 'lucide-react';
import { Reservation } from '../../../lib/types';
import { formatPrice, formatDate } from '../../../lib/formatters';
import { Badge } from '../../../components/ui/badge';
import { EmptyState } from '../../../components/ui/EmptyState';

interface CustomerReservationsTableProps {
  customerRes: Reservation[];
}

export function CustomerReservationsTable({
  customerRes,
}: CustomerReservationsTableProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-150 overflow-hidden">
      {customerRes.length === 0 ? (
        <div className="p-12 text-center">
          <EmptyState
            heading="No Reservations Placed"
            subtitle="You haven't reserved any properties yet. Browse listings and find a place to hold!"
          />
          <Link
            to="/"
            className="btn-primary mt-6 bg-rose-500 hover:bg-rose-600 inline-block font-bold"
          >
            Browse Listings
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {customerRes.map((res) => (
            <div
              key={res.id}
              className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 hover:bg-slate-50/10 transition-all"
            >
              {/* Left: Property Info */}
              <div className="flex gap-4 items-center">
                <div className="w-20 aspect-video bg-slate-100 rounded-md overflow-hidden shrink-0 border border-slate-150">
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
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                    <span>{res.property.location}</span>
                    <span>·</span>
                    <span className="font-bold text-slate-700">
                      {formatPrice(res.property.price)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Booking Dates & Status Badge */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 justify-between">
                {/* Dates */}
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Calendar size={15} className="text-slate-400" />
                  <div className="flex flex-col">
                    <span className="text-[9px] uppercase text-slate-400 block font-bold">
                      Dates Reserved
                    </span>
                    <span>
                      {formatDate(res.startDate)} - {formatDate(res.endDate)}
                    </span>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="shrink-0 flex flex-col items-end gap-1">
                  <Badge
                    variant="secondary"
                    className={
                      res.status === 'APPROVED'
                        ? 'bg-emerald-50 text-emerald-700 border-transparent font-bold px-3 py-1'
                        : res.status === 'PENDING'
                          ? 'bg-amber-50 text-amber-700 border-transparent font-bold px-3 py-1'
                          : 'bg-rose-50 text-rose-700 border-transparent font-bold px-3 py-1'
                    }
                  >
                    {res.status === 'PENDING' ? 'Waiting Approval' : res.status}
                  </Badge>
                  <span className="text-[10px] text-slate-400">
                    {res.status === 'PENDING'
                      ? 'Seller review pending'
                      : res.status === 'APPROVED'
                        ? 'Holding confirmed by owner'
                        : 'Holding offer rejected'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
