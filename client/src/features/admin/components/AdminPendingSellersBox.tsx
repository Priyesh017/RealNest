import { Link } from '@tanstack/react-router';
import { UserCheck, UserX } from 'lucide-react';
import { User } from '../../../lib/types';

interface AdminPendingSellersBoxProps {
  pendingSellers: User[];
  onApprove: (userId: string) => void;
  onReject: (userId: string, name: string) => void;
  isPending: boolean;
}

export function AdminPendingSellersBox({
  pendingSellers,
  onApprove,
  onReject,
  isPending,
}: AdminPendingSellersBoxProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-bold text-[var(--color-navy)] font-heading">
            Pending Seller Registrations ({pendingSellers.length})
          </h3>
          {pendingSellers.length > 0 && (
            <span className="bg-amber-500 text-white px-2 py-0.5 rounded-full text-xs font-bold animate-pulse">
              Action Required
            </span>
          )}
        </div>
        <Link
          to="/admin/users"
          className="text-xs font-semibold text-[var(--color-navy-light)] hover:underline"
        >
          Manage All Users
        </Link>
      </div>

      {pendingSellers.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-400">
          All caught up! No pending seller registrations awaiting review.
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {pendingSellers.map((u) => (
            <div
              key={u.id}
              className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/20 transition-colors"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700 text-sm">
                    {u.name}
                  </span>
                  <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] px-2 py-0.5 rounded-full font-bold">
                    ⏳ PENDING APPROVAL
                  </span>
                </div>
                <span className="text-xs text-slate-400 block mt-0.5">
                  {u.email}
                </span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={() => onApprove(u.id)}
                  disabled={isPending}
                  className="px-3.5 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1"
                >
                  <UserCheck size={14} />
                  Approve Seller
                </button>
                <button
                  onClick={() => onReject(u.id, u.name)}
                  disabled={isPending}
                  className="px-3.5 py-1.5 text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1"
                >
                  <UserX size={14} />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
