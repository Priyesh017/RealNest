import { Users, FileText, CheckCircle, ShieldAlert } from 'lucide-react';

interface AdminStatsCardsProps {
  totalUsersCount: number;
  sellersCount: number;
  customersCount: number;
  totalPropertiesCount: number;
  approvedCount: number;
  pendingCount: number;
}

export function AdminStatsCards({
  totalUsersCount,
  sellersCount,
  customersCount,
  totalPropertiesCount,
  approvedCount,
  pendingCount,
}: AdminStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
      {/* Metric 1 */}
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
          <Users size={24} />
        </div>
        <div>
          <span className="text-xs font-semibold text-slate-400 block uppercase">
            Total Users
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-700">
              {totalUsersCount}
            </span>
            <span className="text-[11px] text-slate-400">
              ({sellersCount} Sellers, {customersCount} Customers)
            </span>
          </div>
        </div>
      </div>

      {/* Metric 2 */}
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="p-3 bg-blue-50 text-[var(--color-navy-light)] rounded-lg">
          <FileText size={24} />
        </div>
        <div>
          <span className="text-xs font-semibold text-slate-400 block uppercase">
            Total Listings
          </span>
          <span className="text-2xl font-bold text-slate-700">
            {totalPropertiesCount}
          </span>
        </div>
      </div>

      {/* Metric 3 */}
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="p-3 bg-emerald-50 text-[var(--color-emerald)] rounded-lg">
          <CheckCircle size={24} />
        </div>
        <div>
          <span className="text-xs font-semibold text-slate-400 block uppercase">
            Approved Listings
          </span>
          <span className="text-2xl font-bold text-slate-700">
            {approvedCount}
          </span>
        </div>
      </div>

      {/* Metric 4 */}
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="p-3 bg-amber-50 text-[var(--color-gold)] rounded-lg">
          <ShieldAlert size={24} />
        </div>
        <div>
          <span className="text-xs font-semibold text-slate-400 block uppercase">
            Pending Review
          </span>
          <span className="text-2xl font-bold text-slate-700">
            {pendingCount}
          </span>
        </div>
      </div>
    </div>
  );
}
