import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import {
  getAdminProperties,
  approveProperty,
  rejectProperty,
  getUsers,
  updateUser,
} from './api';
import { Role } from '../../lib/types';
import { formatPrice } from '../../lib/formatters';
import { Spinner } from '../../components/ui/Spinner';
import { ChevronRight, Eye } from 'lucide-react';

/* Subcomponents */
import { AdminStatsCards } from './components/AdminStatsCards';
import { AdminPendingSellersBox } from './components/AdminPendingSellersBox';

export function AdminDashboardPage() {
  const queryClient = useQueryClient();

  // Fetch admin properties page 0
  const { data: propertiesData, isLoading: isPropsLoading } = useQuery({
    queryKey: ['admin-properties', 0],
    queryFn: () => getAdminProperties(0),
  });

  // Fetch admin users page 0 to show count
  const { data: usersData, isLoading: isUsersLoading } = useQuery({
    queryKey: ['admin-users', 0],
    queryFn: () => getUsers(0),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => approveProperty(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to approve listing');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => rejectProperty(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to reject listing');
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({
      userId,
      role,
      status,
    }: {
      userId: string;
      role: Role;
      status?: string;
    }) => {
      return updateUser(userId, { role, status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to update user status');
    },
  });

  if (isPropsLoading || isUsersLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] page-container">
        <Spinner size={50} />
      </div>
    );
  }

  const allProperties = propertiesData?.content || [];
  const pendingReview = allProperties.filter((p) => p.status === 'PENDING');
  const totalPropertiesCount = propertiesData?.totalElements || 0;
  const allUsers = usersData?.content || [];
  const pendingSellers = allUsers.filter(
    (u) => u.role === 'PENDING_SELLER' || u.status === 'PENDING',
  );
  const totalUsersCount = usersData?.totalElements || 0;
  const sellersCount = allUsers.filter(
    (u) => u.role === 'SELLER' || u.status === 'APPROVED',
  ).length;
  const customersCount = allUsers.filter((u) => u.role === 'CUSTOMER').length;

  const approvedCount = allProperties.filter(
    (p) => p.status === 'APPROVED',
  ).length;
  const pendingCount = allProperties.filter((p) => p.status === 'PENDING').length;

  const handleApproveSeller = (userId: string) => {
    updateUserMutation.mutate({ userId, role: 'SELLER', status: 'APPROVED' });
  };

  const handleRejectSeller = (userId: string, name: string) => {
    if (window.confirm(`Reject seller application for ${name}?`)) {
      updateUserMutation.mutate({
        userId,
        role: 'CUSTOMER',
        status: 'REJECTED',
      });
    }
  };

  return (
    <div className="page-container py-10 animate-fadeIn">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-navy)] font-heading mb-1">
          Admin Control Center
        </h1>
        <p className="text-sm text-slate-400">
          System metrics, seller approvals, and listings moderation desk
        </p>
      </div>

      {/* Stats Cards Component */}
      <AdminStatsCards
        totalUsersCount={totalUsersCount}
        sellersCount={sellersCount}
        customersCount={customersCount}
        totalPropertiesCount={totalPropertiesCount}
        approvedCount={approvedCount}
        pendingCount={pendingCount}
      />

      {/* Admin Action Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Nav (1 Column) */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <h3 className="text-lg font-bold text-[var(--color-navy)] font-heading mb-4 border-b border-slate-50 pb-2">
              Moderator Desk
            </h3>
            <div className="flex flex-col gap-3">
              <Link
                to="/admin/listings"
                className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100/80 rounded-xl transition-all font-semibold text-sm text-slate-700 group"
              >
                <span>Moderate Property Listings</span>
                <ChevronRight
                  size={16}
                  className="text-slate-400 group-hover:translate-x-0.5 transition-transform"
                />
              </Link>
              <Link
                to="/admin/users"
                className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100/80 rounded-xl transition-all font-semibold text-sm text-slate-700 group"
              >
                <div className="flex items-center gap-2">
                  <span>Manage Users &amp; Seller Approvals</span>
                  {pendingSellers.length > 0 && (
                    <span className="bg-amber-500 text-white px-2 py-0.5 rounded-full text-xs font-bold animate-pulse">
                      {pendingSellers.length} Pending
                    </span>
                  )}
                </div>
                <ChevronRight
                  size={16}
                  className="text-slate-400 group-hover:translate-x-0.5 transition-transform"
                />
              </Link>
            </div>
          </div>
        </div>

        {/* Moderate Queues (2 Columns) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Pending Seller Registrations Component */}
          <AdminPendingSellersBox
            pendingSellers={pendingSellers}
            onApprove={handleApproveSeller}
            onReject={handleRejectSeller}
            isPending={updateUserMutation.isPending}
          />

          <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-[var(--color-navy)] font-heading">
                Pending Moderation Queue ({pendingReview.length})
              </h3>
              <Link
                to="/admin/listings"
                className="text-xs font-semibold text-[var(--color-navy-light)] hover:underline"
              >
                View All Queue
              </Link>
            </div>

            {pendingReview.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">
                Yay! No pending listings requiring review.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingReview.slice(0, 5).map((p) => (
                  <div
                    key={p.id}
                    className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/20 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-16 aspect-video bg-slate-100 rounded overflow-hidden border border-slate-100 flex-shrink-0">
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
                        <span className="font-semibold text-slate-700 block text-sm line-clamp-1">
                          {p.title}
                        </span>
                        <span className="text-xs text-slate-400 block">
                          {p.location} •{' '}
                          <strong className="text-[var(--color-gold)] font-sans">
                            {formatPrice(p.price)}
                          </strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                      <Link
                        to="/properties/$id"
                        params={{ id: p.id }}
                        className="p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 rounded-lg transition-colors"
                        title="View listing details"
                      >
                        <Eye size={18} />
                      </Link>
                      <button
                        onClick={() => approveMutation.mutate(p.id)}
                        disabled={approveMutation.isPending}
                        className="px-3 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm('Are you sure you want to reject this property listing?')) {
                            rejectMutation.mutate(p.id);
                          }
                        }}
                        disabled={rejectMutation.isPending}
                        className="px-3 py-1.5 text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg transition-all cursor-pointer disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
