import { Home, CheckCircle2, FileText, XCircle } from 'lucide-react';

interface DashboardStatsOverviewProps {
  totalListings: number;
  approvedCount: number;
  pendingCount: number;
  rejectedCount: number;
}

export function DashboardStatsOverview({
  totalListings,
  approvedCount,
  pendingCount,
  rejectedCount,
}: DashboardStatsOverviewProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
          <Home size={24} />
        </div>
        <div>
          <span className="text-xs font-semibold text-slate-400 block uppercase">
            Total Listings
          </span>
          <span className="text-2xl font-bold text-slate-700">
            {totalListings}
          </span>
        </div>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
          <CheckCircle2 size={24} />
        </div>
        <div>
          <span className="text-xs font-semibold text-slate-400 block uppercase">
            Approved (Active)
          </span>
          <span className="text-2xl font-bold text-slate-700">
            {approvedCount}
          </span>
        </div>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
          <FileText size={24} />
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

      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="p-3 bg-rose-50 text-rose-600 rounded-lg">
          <XCircle size={24} />
        </div>
        <div>
          <span className="text-xs font-semibold text-slate-400 block uppercase">
            Rejected
          </span>
          <span className="text-2xl font-bold text-slate-700">
            {rejectedCount}
          </span>
        </div>
      </div>
    </div>
  );
}
