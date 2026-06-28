import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUsers, updateUser, deleteUser } from './api';
import { useAuth } from '../auth/AuthProvider';
import { Spinner } from '../../components/ui/Spinner';
import { formatDate } from '../../lib/formatters';
import { User, Role } from '../../lib/types';
import { Trash2, UserCheck, ShieldAlert, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from '@tanstack/react-router';

export function AdminUsersPage() {
  const [page, setPage] = useState(0);
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-users', page],
    queryFn: () => getUsers(page),
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ userId, role, status }: { userId: string; role: Role; status?: string }) => {
      return updateUser(userId, { role, status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to update user role');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (userId: string) => deleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to delete user');
    },
  });

  const handleDelete = (userId: string) => {
    if (userId === currentUser?.id) {
      alert('Security Safeguard: You cannot delete your own admin account.');
      return;
    }
    if (window.confirm('Are you sure you want to delete this user? All their properties will be removed.')) {
      deleteMutation.mutate(userId);
    }
  };

  const handleRoleChange = (userId: string, newRole: Role, newStatus?: string) => {
    if (userId === currentUser?.id) {
      alert('Security Safeguard: You cannot change your own admin privileges.');
      return;
    }
    updateRoleMutation.mutate({ userId, role: newRole, status: newStatus });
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
        Failed to load registered users. Please check your admin privileges.
      </div>
    );
  }

  const allUsers = data?.content || [];
  const pendingSellersCount = allUsers.filter(u => u.role === 'PENDING_SELLER').length;
  const users = roleFilter === 'ALL' ? allUsers : allUsers.filter(u => u.role === roleFilter);
  const totalPages = data?.totalPages || 0;

  return (
    <div className="page-container py-10 animate-fadeIn">
      {/* Back to admin center */}
      <div className="mb-6">
        <Link to="/admin" className="text-slate-500 hover:text-[var(--color-navy-light)] font-semibold inline-flex items-center gap-2 text-sm transition-colors">
          <ArrowLeft size={16} />
          Back to Control Center
        </Link>
      </div>

      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-navy)] font-heading mb-1">
            Registered Users & Role Approval
          </h1>
          <p className="text-sm text-slate-400">View and approve seller accounts, customer profiles, and permissions</p>
        </div>

        {/* Role Filters */}
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-sm self-start">
          {['ALL', 'PENDING_SELLER', 'SELLER', 'CUSTOMER', 'ADMIN'].map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                roleFilter === role
                  ? 'bg-slate-900 text-white shadow'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {role === 'ALL' ? 'All Users' : role === 'PENDING_SELLER' ? 'Pending Sellers' : role + 's'}
              {role === 'PENDING_SELLER' && pendingSellersCount > 0 && (
                <span className="bg-amber-500 text-white px-1.5 py-0.5 rounded-full text-[10px]">
                  {pendingSellersCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Pending Sellers Banner */}
      {pendingSellersCount > 0 && roleFilter !== 'PENDING_SELLER' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500 text-white rounded-lg">
              <ShieldAlert size={20} />
            </div>
            <div>
              <h3 className="font-bold text-amber-900 text-sm">Action Required: {pendingSellersCount} Pending Seller Registration{pendingSellersCount > 1 ? 's' : ''}</h3>
              <p className="text-xs text-amber-700">Review seller applications below and approve their access to list properties.</p>
            </div>
          </div>
          <button
            onClick={() => setRoleFilter('PENDING_SELLER')}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg transition-all shrink-0 shadow-sm"
          >
            Review Applications ({pendingSellersCount})
          </button>
        </div>
      )}

      {/* Users table */}
      <div className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-[var(--color-navy)] font-heading">User Directory ({users.length})</h2>
          <span className="text-xs text-slate-400">Showing {roleFilter.toLowerCase()} accounts</span>
        </div>

        {users.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">No users found for selected filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role Status</th>
                  <th className="px-6 py-4">Joined Date</th>
                  <th className="px-6 py-4 text-right">Actions / Role Approval</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-700">{u.name}</td>
                    <td className="px-6 py-4">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                        u.role === 'ADMIN'
                          ? 'bg-purple-100 text-purple-700'
                          : u.status === 'REJECTED'
                          ? 'bg-rose-100 text-rose-800 border border-rose-300'
                          : u.role === 'SELLER' || u.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : u.role === 'PENDING_SELLER' || u.status === 'PENDING'
                          ? 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {u.status === 'REJECTED' ? '✕ REJECTED SELLER' : u.role === 'PENDING_SELLER' || u.status === 'PENDING' ? '⏳ PENDING SELLER' : u.role === 'SELLER' ? '✓ APPROVED SELLER' : u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {u.createdAt ? formatDate(u.createdAt) : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {u.role === 'PENDING_SELLER' || u.status === 'PENDING' ? (
                          <div className="flex items-center gap-2 mr-1">
                            <button
                              onClick={() => handleRoleChange(u.id, 'SELLER', 'APPROVED')}
                              disabled={updateRoleMutation.isPending}
                              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer hover:-translate-y-0.5"
                              title="Approve Seller Account"
                            >
                              <UserCheck size={14} />
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm('Reject this seller application? The account will be marked as rejected.')) {
                                  handleRoleChange(u.id, 'CUSTOMER', 'REJECTED');
                                }
                              }}
                              disabled={updateRoleMutation.isPending}
                              className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition-all cursor-pointer hover:-translate-y-0.5"
                              title="Reject Seller Application"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value as Role, e.target.value === 'SELLER' ? 'APPROVED' : e.target.value === 'PENDING_SELLER' ? 'PENDING' : 'ACTIVE')}
                            disabled={updateRoleMutation.isPending || u.id === currentUser?.id}
                            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500 cursor-pointer disabled:opacity-50"
                          >
                            <option value="CUSTOMER">Customer</option>
                            <option value="PENDING_SELLER">Pending Seller</option>
                            <option value="SELLER">Approved Seller</option>
                            <option value="ADMIN">Admin</option>
                          </select>
                        )}
                        <button
                          onClick={() => handleDelete(u.id)}
                          disabled={deleteMutation.isPending || u.id === currentUser?.id}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all disabled:opacity-50 cursor-pointer"
                          title="Delete User"
                        >
                          <Trash2 size={16} />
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
