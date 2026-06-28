import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link, useNavigate } from '@tanstack/react-router';
import { getPropertyById } from './api';
import { addToCart } from '../dashboard/cartApi';
import { directReserve } from '../dashboard/reservationApi';
import { Spinner } from '../../components/ui/Spinner';
import { ArrowLeft, CheckCircle, ShieldAlert } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';

/* Subcomponents */
import { PropertyHeader } from './components/PropertyHeader';
import { PropertyGallery } from './components/PropertyGallery';
import { PropertySpecsSection } from './components/PropertySpecsSection';
import { ReservationWidget } from './components/ReservationWidget';

export function PropertyDetailPage() {
  const { id } = useParams({ from: '/properties/$id' });
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Reservation Form State
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: property, isLoading, error } = useQuery({
    queryKey: ['property', id],
    queryFn: () => getPropertyById(id),
  });

  const cartMutation = useMutation({
    mutationFn: () => addToCart({ propertyId: id, startDate, endDate }),
    onSuccess: () => {
      setSuccessMsg('Property added to your Booking Cart! You can view it in the cart.');
      setErrorMsg(null);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.message || 'Failed to add to cart.');
      setSuccessMsg(null);
    },
  });

  const reserveMutation = useMutation({
    mutationFn: () => directReserve({ propertyId: id, startDate, endDate }),
    onSuccess: () => {
      setSuccessMsg('Reservation request submitted successfully! Waiting for seller approval.');
      setErrorMsg(null);
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      setTimeout(() => {
        navigate({ to: '/dashboard' });
      }, 2500);
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.message || 'Failed to reserve property.');
      setSuccessMsg(null);
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] page-container">
        <Spinner size={50} />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="page-container py-16 text-center">
        <div className="max-w-md mx-auto bg-rose-50 border border-rose-100 rounded-xl p-8 flex flex-col items-center gap-4">
          <h2 className="text-xl font-bold text-rose-800 font-heading">Listing Not Found</h2>
          <p className="text-sm text-rose-600">
            The property listing you are trying to view does not exist, has been deleted, or is pending administrative approval.
          </p>
          <Link to="/" className="btn-primary mt-2">
            <ArrowLeft size={16} />
            Back to Listings
          </Link>
        </div>
      </div>
    );
  }

  const images =
    property.images && property.images.length > 0
      ? property.images
      : [
          {
            id: 'placeholder',
            publicId: 'placeholder',
            url: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80',
            sortOrder: 0,
          },
        ];

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate({ to: '/login' });
      return;
    }
    if (!startDate || !endDate) {
      setErrorMsg('Please select both start and end reservation dates.');
      return;
    }
    setErrorMsg(null);
    cartMutation.mutate();
  };

  const handleDirectReserve = () => {
    if (!isAuthenticated) {
      navigate({ to: '/login' });
      return;
    }
    if (!startDate || !endDate) {
      setErrorMsg('Please select both start and end reservation dates.');
      return;
    }
    setErrorMsg(null);
    reserveMutation.mutate();
  };

  return (
    <div className="page-container py-6 animate-fadeIn pb-24">
      {/* Property Header */}
      <PropertyHeader property={property} />

      {/* Notifications */}
      {successMsg && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle size={18} className="text-emerald-600 shrink-0" />
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-sm font-semibold flex items-center gap-2">
          <ShieldAlert size={18} className="text-rose-600 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* Gallery */}
      <PropertyGallery
        title={property.title}
        images={images}
        showAllPhotos={showAllPhotos}
        setShowAllPhotos={setShowAllPhotos}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
        {/* Left Side: Specs & Description */}
        <PropertySpecsSection property={property} />

        {/* Right Side: Reservation Card */}
        <ReservationWidget
          property={property}
          user={user}
          isAuthenticated={isAuthenticated}
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          handleDirectReserve={handleDirectReserve}
          handleAddToCart={handleAddToCart}
          reservePending={reserveMutation.isPending}
          cartPending={cartMutation.isPending}
        />
      </div>
    </div>
  );
}
