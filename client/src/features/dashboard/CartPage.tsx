import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCart, removeFromCart, updateCartItem, clearCart } from './cartApi';
import { checkoutCart } from './reservationApi';
import { formatPrice, formatDate } from '../../lib/formatters';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/button';
import { Trash2, Calendar, ArrowRight, Loader2, ArrowLeft, ShoppingBag, ShieldCheck, MapPin } from 'lucide-react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';

export function CartPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { data: cartItems, isLoading, error } = useQuery({
    queryKey: ['cart'],
    queryFn: getCart,
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => removeFromCart(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
    onError: () => {
      setErrorMsg('Failed to remove item from cart.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, start, end }: { id: string; start: string; end: string }) =>
      updateCartItem(id, start, end),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      setErrorMsg(null);
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.message || 'Failed to update reservation dates.');
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: () => checkoutCart(),
    onSuccess: () => {
      setSuccessMsg('Your booking order has been successfully placed! Waiting for sellers\' approval.');
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      setTimeout(() => {
        navigate({ to: '/dashboard' });
      }, 3000);
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.message || 'Failed to submit reservations.');
    },
  });

  const handleDateChange = (id: string, start: string, end: string) => {
    if (!start || !end) return;
    updateMutation.mutate({ id, start, end });
  };

  const handleCheckout = () => {
    setErrorMsg(null);
    checkoutMutation.mutate();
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
        Failed to load your cart. Please try again.
      </div>
    );
  }

  const items = cartItems || [];

  if (successMsg) {
    return (
      <div className="page-container py-16 text-center max-w-xl mx-auto animate-fadeIn">
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-8 flex flex-col items-center gap-4 shadow-sm">
          <div className="h-16 w-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
            <ShieldCheck size={36} />
          </div>
          <h2 className="text-2xl font-bold text-emerald-800 font-heading">Reservations Submitted</h2>
          <p className="text-slate-600">
            {successMsg}
          </p>
          <p className="text-xs text-slate-400">Redirecting to your dashboard in a few seconds...</p>
          <Link to="/dashboard" className="btn-primary mt-4 bg-emerald-600 hover:bg-emerald-700">
            Go to My Reservations
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container py-10 max-w-5xl animate-fadeIn pb-24">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link to="/" className="p-2 hover:bg-slate-100 rounded-full transition text-slate-500">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-navy)] font-heading mb-1 flex items-center gap-3">
            <ShoppingBag className="text-rose-500" size={32} />
            Booking Cart
          </h1>
          <p className="text-sm text-slate-400">Review your real estate holdings and submit for approval</p>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-lg text-sm mb-6">
          {errorMsg}
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-150 p-12 shadow-sm text-center">
          <EmptyState
            heading="Your Cart is Empty"
            subtitle="Explore our approved listings and add properties to reserve them."
          />
          <Link to="/" className="btn-primary mt-6 bg-rose-500 hover:bg-rose-600 inline-block font-bold">
            Explore Properties
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items List */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-5 relative hover:shadow-md transition-all"
              >
                {/* Image */}
                <div className="w-full sm:w-40 aspect-video sm:aspect-square bg-slate-100 rounded-lg overflow-hidden shrink-0 border border-slate-100">
                  <img
                    src={item.property.primaryImageUrl || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=150&q=80'}
                    alt={item.property.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex justify-between items-start gap-4">
                      <Link
                        to="/properties/$id"
                        params={{ id: item.property.id }}
                        className="font-bold text-slate-800 hover:text-rose-500 text-lg block truncate"
                      >
                        {item.property.title}
                      </Link>
                      <button
                        onClick={() => removeMutation.mutate(item.id)}
                        disabled={removeMutation.isPending}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove from cart"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 font-semibold flex items-center gap-1">
                      <MapPin size={12} />
                      {item.property.location}
                    </p>
                  </div>

                  {/* Dates Editor */}
                  <div className="mt-4 sm:mt-0 flex flex-col sm:flex-row sm:items-center gap-4 bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                    <div className="flex-1 flex items-center gap-2">
                      <Calendar size={14} className="text-slate-400" />
                      <div className="grid grid-cols-2 gap-2 w-full">
                        <div>
                          <label className="text-[9px] uppercase text-slate-400 font-bold block mb-0.5">Start Date</label>
                          <input
                            type="date"
                            value={item.startDate}
                            onChange={(e) => handleDateChange(item.id, e.target.value, item.endDate)}
                            className="bg-transparent font-bold text-slate-700 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] uppercase text-slate-400 font-bold block mb-0.5">End Date</label>
                          <input
                            type="date"
                            value={item.endDate}
                            onChange={(e) => handleDateChange(item.id, item.startDate, e.target.value)}
                            className="bg-transparent font-bold text-slate-700 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout Card */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm sticky top-28 flex flex-col gap-6">
              <h3 className="text-lg font-bold text-slate-800 border-b pb-3">Order Summary</h3>
              
              <div className="flex flex-col gap-4 text-sm text-slate-600 font-medium">
                <div className="flex justify-between">
                  <span>Selected Listings</span>
                  <span className="font-bold text-slate-800">{items.length} Properties</span>
                </div>
                <div className="flex justify-between border-t pt-3">
                  <span>Holding Deposits</span>
                  <span className="text-slate-400 text-xs">(Subject to contracts)</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={checkoutMutation.isPending || updateMutation.isPending}
                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-3.5 rounded-lg transition-all flex items-center justify-center gap-2 text-base shadow-md disabled:opacity-50"
              >
                {checkoutMutation.isPending ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <ArrowRight size={18} />
                )}
                Submit Reservations
              </button>

              <div className="text-center">
                <button
                  onClick={() => {
                    if (window.confirm('Clear all items from your cart?')) {
                      clearCart().then(() => queryClient.invalidateQueries({ queryKey: ['cart'] }));
                    }
                  }}
                  className="text-xs text-slate-400 hover:text-red-500 font-semibold underline underline-offset-2"
                >
                  Clear Booking Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
