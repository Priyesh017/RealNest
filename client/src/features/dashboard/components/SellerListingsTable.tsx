import { Link } from '@tanstack/react-router';
import { Edit3, Trash2 } from 'lucide-react';
import { PropertySummary } from '../../../lib/types';
import { formatPrice, formatDate } from '../../../lib/formatters';
import { Badge } from '../../../components/ui/badge';
import { EmptyState } from '../../../components/ui/EmptyState';

interface SellerListingsTableProps {
  listings: PropertySummary[];
  handleEdit: (id: string) => void;
  handleDelete: (id: string) => void;
  deletePending: boolean;
}

export function SellerListingsTable({
  listings,
  handleEdit,
  handleDelete,
  deletePending,
}: SellerListingsTableProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-150 overflow-hidden">
      {listings.length === 0 ? (
        <div className="p-12 text-center">
          <EmptyState
            heading="No Listings Found"
            subtitle="You haven't listed any properties yet. Click 'Add New Property' to get started."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <th className="px-6 py-4">Property</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date Listed</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
              {listings.map((p) => (
                <tr
                  key={p.id}
                  className="hover:bg-slate-50/50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 aspect-video bg-slate-100 rounded-md overflow-hidden flex-shrink-0 border border-slate-100">
                        <img
                          src={
                            p.primaryImageUrl ||
                            'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=100&q=80'
                          }
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <Link
                          to="/properties/$id"
                          params={{ id: p.id }}
                          className="font-bold text-slate-700 hover:text-rose-500 block line-clamp-1"
                        >
                          {p.title}
                        </Link>
                        <span className="text-xs text-slate-400 block">
                          {p.location}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge
                      variant="secondary"
                      className={
                        p.type === 'SALE'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-purple-50 text-purple-700'
                      }
                    >
                      {p.type}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-700">
                    {formatPrice(p.price)}
                  </td>
                  <td className="px-6 py-4">
                    <Badge
                      variant={
                        p.status === 'APPROVED'
                          ? 'secondary'
                          : p.status === 'PENDING'
                            ? 'outline'
                            : 'destructive'
                      }
                      className={
                        p.status === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-700 border-transparent'
                          : ''
                      }
                    >
                      {p.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-slate-400">
                    {formatDate(p.dateListed)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(p.id)}
                        className="p-2 text-slate-500 hover:text-rose-600 hover:bg-slate-50 rounded-lg transition-all"
                        title="Edit"
                      >
                        <Edit3 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        disabled={deletePending}
                        className="p-2 text-rose-500 hover:text-rose-700 hover:bg-slate-50 rounded-lg transition-all disabled:opacity-50"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
