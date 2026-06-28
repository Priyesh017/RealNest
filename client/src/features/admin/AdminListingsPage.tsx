import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAdminProperties, approveProperty, rejectProperty, adminDeleteProperty } from './api';
import { formatPrice, formatDate } from '../../lib/formatters';
import { Badge } from '../../components/ui/badge';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Trash2, CheckCircle2, XCircle, ArrowLeft, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { Link } from '@tanstack/react-router';

export function AdminListingsPage() {
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-properties', page],
    queryFn: () => getAdminProperties(page),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => approveProperty(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to approve property');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => rejectProperty(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to reject property');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminDeleteProperty(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to delete property');
    },
  });

  const handleDelete = (id: string) => {
    if (window.confirm('Moderator Action: Are you sure you want to delete this listing permanently?')) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] page-container">
        <Spinner size={50} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container py-12 text-center text-rose-500 font-medium bg-rose-50 border border-rose-100 rounded-xl">
        Failed to load properties queue. Please verify your admin privileges.
      </div>
    );
  }

  let listings = data?.content || [];
  const totalPages = data?.totalPages || 0;

  // Apply status filter locally if not ALL
  if (statusFilter !== 'ALL') {
    listings = listings.filter((p) => p.status === statusFilter);
  }

  return (
    <div className="page-container py-10 animate-fadeIn">
      {/* Back link */}
      <div className="mb-6">
        <Link to="/admin" className="text-slate-500 hover:text-[var(--color-navy-light)] font-semibold inline-flex items-center gap-2 text-sm transition-colors">
          <ArrowLeft size={16} />
          Back to Control Center
        </Link>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-navy)] font-heading mb-1">
            Properties Moderation Queue
          </h1>
          <p className="text-sm text-slate-400">Review, approve, or reject property listings</p>
        </div>

        {/* Filter Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 uppercase">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-input py-1.5 px-3 w-40 text-xs cursor-pointer"
          >
            <option value="ALL">All Listings</option>
            <option value="PENDING">Pending Approval</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Listings Table */}
      <div className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-[var(--color-navy)] font-heading">Submissions Queue</h2>
        </div>

        {listings.length === 0 ? (
          <div className="p-8">
            <EmptyState
              heading="No Listings Found"
              subtitle="The moderation queue is currently empty for this status."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  <th className="px-6 py-4">Listing</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Date Listed</th>
                  <th className="px-6 py-4 text-right">Moderator Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {listings.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 aspect-video bg-slate-100 rounded overflow-hidden border border-slate-100 flex-shrink-0">
                          <img
                            src={p.primaryImageUrl || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=100&q=80'}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <span className="font-semibold text-slate-700 block line-clamp-1">{p.title}</span>
                          <span className="text-xs text-slate-400 block">{p.location}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="secondary" className={p.type === 'SALE' ? "bg-blue-100 text-blue-800" : "bg-purple-100 text-purple-800"}>
                        {p.type}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-700">
                      {formatPrice(p.price)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={p.status === 'REJECTED' ? 'destructive' : 'secondary'}>
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {formatDate(p.dateListed)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to="/properties/$id"
                          params={{ id: p.id }}
                          className="p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 rounded-lg transition-colors"
                          title="View listing details"
                        >
                          <Eye size={18} />
                        </Link>
                        {p.status === 'PENDING' && (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => approveMutation.mutate(p.id)}
                              disabled={approveMutation.isPending}
                              className="px-3 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              title="Approve Listing"
                            >
                              <CheckCircle2 size={14} />
                              Approve
                            </button>
                            <button
                              onClick={() => rejectMutation.mutate(p.id)}
                              disabled={rejectMutation.isPending}
                              className="px-3 py-1.5 text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              title="Reject Listing"
                            >
                              <XCircle size={14} />
                              Reject
                            </button>
                          </div>
                        )}
                        <button
                          onClick={() => handleDelete(p.id)}
                          disabled={deleteMutation.isPending}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all disabled:opacity-50"
                          title="Delete Listing"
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="btn-secondary px-4 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={16} />
            Prev
          </button>
          <span className="text-sm font-semibold text-slate-600">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className="btn-secondary px-4 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
