import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { getMyProperties, deleteProperty } from '../properties/api';
import {
  getCustomerReservations,
  getSellerReservations,
  approveReservation,
  rejectReservation,
} from './reservationApi';
import { Spinner } from '../../components/ui/Spinner';
import { toast } from '../../lib/toast';
import { Plus, Home, ShieldAlert } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';

/* Subcomponents */
import { DashboardStatsOverview } from './components/DashboardStatsOverview';
import { SellerListingsTable } from './components/SellerListingsTable';
import { SellerReservationsTable } from './components/SellerReservationsTable';
import { CustomerReservationsTable } from './components/CustomerReservationsTable';

export function CustomerDashboardPage() {
  const { user } = useAuth();
  const [page] = useState(0);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Queries for Seller
  const { data: propertiesData, isLoading: propertiesLoading } = useQuery({
    queryKey: ['my-properties', page],
    queryFn: () => getMyProperties(page),
    enabled: user?.role === 'SELLER',
  });

  const { data: sellerReservations, isLoading: sellerReservationsLoading } = useQuery({
    queryKey: ['seller-reservations'],
    queryFn: () => getSellerReservations(),
    enabled: user?.role === 'SELLER',
  });

  // Queries for Customer
  const { data: customerReservations, isLoading: customerReservationsLoading } = useQuery({
    queryKey: ['customer-reservations'],
    queryFn: () => getCustomerReservations(),
    enabled: user?.role === 'CUSTOMER',
  });

  // Mutations for Seller
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteProperty(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-properties'] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to delete listing');
    },
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => approveReservation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seller-reservations'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to approve reservation');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => rejectReservation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seller-reservations'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to reject reservation');
    },
  });

  const handleEdit = (id: string) => {
    navigate({ to: `/dashboard/properties/${id}/edit` as any });
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this listing permanently?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleApprove = (id: string) => {
    if (window.confirm('Are you sure you want to approve this reservation?')) {
      approveMutation.mutate(id);
    }
  };

  const handleReject = (id: string) => {
    if (window.confirm('Are you sure you want to reject this reservation?')) {
      rejectMutation.mutate(id);
    }
  };

  // Loading States
  if (user?.role === 'SELLER' && (propertiesLoading || sellerReservationsLoading)) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] page-container">
        <Spinner size={50} />
      </div>
    );
  }

  if (user?.role === 'CUSTOMER' && customerReservationsLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] page-container">
        <Spinner size={50} />
      </div>
    );
  }

  // SELLER DASHBOARD VIEW
  if (user?.role === 'SELLER') {
    const listings = propertiesData?.content || [];
    const totalListings = propertiesData?.totalElements || 0;
    const reservations = sellerReservations || [];

    const pendingCount = listings.filter((p) => p.status === 'PENDING').length;
    const approvedCount = listings.filter((p) => p.status === 'APPROVED').length;
    const rejectedCount = listings.filter((p) => p.status === 'REJECTED').length;

    return (
      <div className="page-container py-10 animate-fadeIn pb-24">
        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-navy)] font-heading mb-1">
              Seller Dashboard
            </h1>
            <p className="text-sm text-slate-400">
              Manage your listings, photos, and customer reservations
            </p>
          </div>
          <Link
            to="/dashboard/properties/new"
            className="btn-primary bg-rose-600 hover:bg-rose-700 text-white font-bold px-5 py-3 rounded-lg flex items-center gap-2 shadow-md"
          >
            <Plus size={18} />
            Add New Property
          </Link>
        </div>

        {/* Stats Cards */}
        <DashboardStatsOverview
          totalListings={totalListings}
          approvedCount={approvedCount}
          pendingCount={pendingCount}
          rejectedCount={rejectedCount}
        />

        {/* Tabs for Listings and Reservations */}
        <Tabs defaultValue="listings" className="w-full">
          <TabsList className="grid w-full sm:w-[400px] grid-cols-2 mb-6">
            <TabsTrigger value="listings" className="font-bold">
              My Listings
            </TabsTrigger>
            <TabsTrigger value="reservations" className="font-bold relative">
              Reservations
              {reservations.filter((r) => r.status === 'PENDING').length > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-bold h-5 w-5 text-[10px] rounded-full flex items-center justify-center border-2 border-white">
                  {reservations.filter((r) => r.status === 'PENDING').length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="listings">
            <SellerListingsTable
              listings={listings}
              handleEdit={handleEdit}
              handleDelete={handleDelete}
              deletePending={deleteMutation.isPending}
            />
          </TabsContent>

          <TabsContent value="reservations">
            <SellerReservationsTable
              reservations={reservations}
              handleApprove={handleApprove}
              handleReject={handleReject}
              actionPending={approveMutation.isPending || rejectMutation.isPending}
            />
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  // PENDING SELLER DASHBOARD VIEW
  if (user?.role === 'PENDING_SELLER') {
    return (
      <div className="page-container py-12 animate-fadeIn max-w-3xl">
        <div className="bg-white rounded-2xl p-8 md:p-12 shadow-xl border border-amber-200 text-center relative overflow-hidden">
          <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner animate-pulse">
            <ShieldAlert size={40} />
          </div>
          <span className="inline-block px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full mb-3 uppercase tracking-wider">
            Registration Pending
          </span>
          <h1 className="text-3xl font-bold text-slate-900 font-heading mb-3">
            Seller Approval in Progress
          </h1>
          <p className="text-slate-600 text-base max-w-lg mx-auto leading-relaxed mb-8">
            Welcome, <span className="font-semibold text-slate-800">{user?.name}</span>! Your request to become an authorized seller on RealNest has been submitted to our administrative team.
          </p>

          <div className="bg-amber-50/70 border border-amber-200/60 rounded-xl p-6 text-left max-w-xl mx-auto mb-8 space-y-3">
            <h4 className="font-bold text-amber-900 text-sm flex items-center gap-2">
              <span>📋</span> What happens next?
            </h4>
            <ul className="text-xs text-amber-800 space-y-2 list-disc list-inside">
              <li>Our admins review your seller credentials for identity & property compliance.</li>
              <li>Once approved, your dashboard will automatically unlock the <strong>Add Property</strong> tool.</li>
              <li>You can return here anytime to check your account status.</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-slate-900 hover:bg-slate-800 text-white transition-all shadow-md"
            >
              <Home size={18} />
              Browse Public Listings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // CUSTOMER DASHBOARD VIEW (My Reservations)
  const customerRes = customerReservations || [];

  return (
    <div className="page-container py-10 animate-fadeIn pb-24 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-navy)] font-heading mb-1">
          My Reservations
        </h1>
        <p className="text-sm text-slate-400">
          View and track the status of your property holding reservations
        </p>
      </div>

      <CustomerReservationsTable customerRes={customerRes} />
    </div>
  );
}
