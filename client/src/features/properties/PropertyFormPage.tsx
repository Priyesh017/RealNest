import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams, Link } from '@tanstack/react-router';
import { createProperty, updateProperty, getPropertyById } from './api';
import { propertySchema } from '../../lib/validation/property.schemas';
import { PropertyRequest, PropertyType } from '../../lib/types';
import { ImageUpload } from './ImageUpload';
import { Spinner } from '../../components/ui/Spinner';
import { Input } from '../../components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../components/ui/form';
import { ArrowLeft, Plus, Save, Loader2, Sparkles, Wand2, UploadCloud, Image as ImageIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { z } from 'zod';
import { toast } from '../../lib/toast';

interface PropertyFormPageProps {
  mode: 'create' | 'edit';
}

type PropertyFormValues = z.infer<typeof propertySchema>;

const DEMO_TEMPLATES = [
  {
    title: 'Luxury Serenity Villa with Panoramic Views',
    description: 'Experience unmatched elegance in this ultra-luxury architectural masterpiece. Featuring floor-to-ceiling glass walls, a private infinity pool, state-of-the-art smart home automation, landscaped zen gardens, and custom designer finishes throughout. Situated in a prime gated enclave ensuring supreme privacy and security.',
    price: 45000000,
    type: 'SALE' as const,
    location: 'Bandra West, Mumbai, Maharashtra',
    contactName: 'Vikramaditya Singhania',
    contactEmail: 'vikram.singhania@luxuryestates.in',
    contactPhone: '+91 98200 12345',
    bedrooms: 4,
    bathrooms: 5,
    area: 4200,
    furnishingStatus: 'FULLY_FURNISHED' as const,
    amenities: ['Swimming Pool', 'Gym', 'Power Backup', 'Wi-Fi', 'Gated Security', 'Covered Parking', 'Garden', 'BBQ Area'],
    maintenanceFees: 15000,
    taxes: 120000,
    ownershipType: 'FREEHOLD' as const,
    virtualTourUrl: 'https://my.matterport.com/show/?m=sample_luxury_villa',
  },
  {
    title: 'Ultra-Modern Sky Residence Penthouse',
    description: 'A soaring duplex penthouse offering unobstructed city skyline and ocean vistas. Boasts a private rooftop jacuzzi, double-height living room, imported Italian marble flooring, and private elevator lobby. Exclusive residents-only clubhouse access.',
    price: 65000000,
    type: 'SALE' as const,
    location: 'Worli Sea Face, Mumbai, Maharashtra',
    contactName: 'Ananya Deshmukh',
    contactEmail: 'ananya@skylinerealty.com',
    contactPhone: '+91 98111 88990',
    bedrooms: 4,
    bathrooms: 4,
    area: 3800,
    furnishingStatus: 'FULLY_FURNISHED' as const,
    amenities: ['Swimming Pool', 'Gym', 'Power Backup', 'Wi-Fi', 'Gated Security', 'Covered Parking', 'Elevator', 'Balcony'],
    maintenanceFees: 22000,
    taxes: 180000,
    ownershipType: 'FREEHOLD' as const,
    virtualTourUrl: 'https://my.matterport.com/show/?m=sample_penthouse',
  },
  {
    title: 'Contemporary Botanical Garden Residence',
    description: 'Spacious and beautifully illuminated 3-bedroom luxury residence surrounded by lush greenery. Features open-plan living, gourmet chef kitchen, solar power integration, and designated covered parking slots.',
    price: 125000,
    type: 'RENT' as const,
    location: 'Indiranagar, Bangalore, Karnataka',
    contactName: 'Rohan Mehta',
    contactEmail: 'rohan.mehta@estates.in',
    contactPhone: '+91 99000 55443',
    bedrooms: 3,
    bathrooms: 3,
    area: 2400,
    furnishingStatus: 'SEMI_FURNISHED' as const,
    amenities: ['Power Backup', 'Wi-Fi', 'Gated Security', 'Covered Parking', 'Balcony', 'Garden'],
    maintenanceFees: 8000,
    taxes: 0,
    ownershipType: 'FREEHOLD' as const,
    virtualTourUrl: 'https://my.matterport.com/show/?m=sample_townhouse',
  },
];

const AVAILABLE_AMENITIES = [
  'Swimming Pool',
  'Gym',
  'Power Backup',
  'Wi-Fi',
  'Gated Security',
  'Covered Parking',
  'Elevator',
  'Balcony',
  'Garden',
  'BBQ Area',
];

export function PropertyFormPage({ mode }: PropertyFormPageProps) {
  const { id } = useParams({ strict: false });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch property if in edit mode
  const { data: property, isLoading } = useQuery({
    queryKey: ['property', id],
    queryFn: () => getPropertyById(id!),
    enabled: mode === 'edit' && !!id,
  });

  const form = useForm<PropertyFormValues>({
    resolver: zodResolver(propertySchema) as any,
    defaultValues: {
      title: '',
      description: '',
      price: 0,
      type: 'SALE',
      location: '',
      contactName: '',
      contactEmail: '',
      contactPhone: '',
      bedrooms: 0,
      bathrooms: 0,
      area: 0,
      furnishingStatus: 'UNFURNISHED',
      amenities: [],
      maintenanceFees: 0,
      taxes: 0,
      ownershipType: 'FREEHOLD',
      virtualTourUrl: '',
      autoGenerateDummyImages: true,
    },
  });

  // Update form default values when property data loads
  useEffect(() => {
    if (property && mode === 'edit') {
      form.reset({
        title: property.title,
        description: property.description || '',
        price: property.price,
        type: property.type as PropertyType,
        location: property.location,
        contactName: property.contactName || '',
        contactEmail: property.contactEmail || '',
        contactPhone: property.contactPhone || '',
        bedrooms: property.bedrooms || 0,
        bathrooms: property.bathrooms || 0,
        area: property.area || 0,
        furnishingStatus: property.furnishingStatus || 'UNFURNISHED',
        amenities: property.amenities || [],
        maintenanceFees: property.maintenanceFees || 0,
        taxes: property.taxes || 0,
        ownershipType: property.ownershipType || 'FREEHOLD',
        virtualTourUrl: property.virtualTourUrl || '',
        autoGenerateDummyImages: false,
      });
    }
  }, [property, mode, form]);

  const mutation = useMutation({
    mutationFn: (data: PropertyRequest) => {
      return mode === 'create'
        ? createProperty(data)
        : updateProperty(id!, data);
    },
    onSuccess: (savedProperty) => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['property', id] });
      
      const wasDummyImage = form.getValues('autoGenerateDummyImages');
      if (mode === 'create' && !wasDummyImage) {
        // Go to edit mode to upload manual photos
        navigate({ to: `/dashboard/properties/${savedProperty.id}/edit` as any });
      } else {
        navigate({ to: '/dashboard' });
      }
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to save property listing';
      setErrorMsg(msg);
    },
  });

  const handleAutoGenerateAll = () => {
    const template = DEMO_TEMPLATES[Math.floor(Math.random() * DEMO_TEMPLATES.length)];
    form.reset({
      ...template,
      autoGenerateDummyImages: true,
    });
    toast.success('Auto-filled all property details & attached 5 gallery photos!');
  };

  const onSubmit = (values: PropertyFormValues) => {
    setErrorMsg(null);
    mutation.mutate(values as PropertyRequest);
  };

  const selectedAmenities = form.watch('amenities') || [];

  const handleAmenityToggle = (amenity: string) => {
    if (selectedAmenities.includes(amenity)) {
      form.setValue('amenities', selectedAmenities.filter((a) => a !== amenity));
    } else {
      form.setValue('amenities', [...selectedAmenities, amenity]);
    }
  };

  if (mode === 'edit' && isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] page-container">
        <Spinner size={50} />
      </div>
    );
  }

  return (
    <div className="page-container py-10 max-w-4xl animate-fadeIn">
      <div className="mb-6">
        <Link to="/dashboard" className="text-slate-500 hover:text-[var(--color-navy-light)] font-semibold inline-flex items-center gap-2 text-sm transition-colors">
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </div>

      <div className="flex flex-col gap-8">
        <div className="bg-white p-8 rounded-xl shadow-md border border-slate-100">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-6 border-b border-slate-100">
            <div>
              <h2 className="text-3xl font-bold text-[var(--color-navy)] font-heading mb-2">
                {mode === 'create' ? 'Create Property Listing' : 'Edit Property Listing'}
              </h2>
              <p className="text-sm text-slate-400">
                Enter detailed information to list your property. Only approved listings are shown publicly.
              </p>
            </div>
            {mode === 'create' && (
              <button
                type="button"
                onClick={handleAutoGenerateAll}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-[#FF385C] to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white shadow-lg shadow-rose-500/25 transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer shrink-0"
              >
                <Wand2 size={18} className="animate-bounce" />
                Auto-Generate All Details & Images
              </button>
            )}
          </div>

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-lg text-sm mb-6">
              {errorMsg}
            </div>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-8">
              
              {/* Section 1: Core Details */}
              <div className="space-y-5">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">1. Core Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <FormField
                      control={form.control as any}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold text-slate-700">Listing Title *</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. 4BHK Luxury Villa with Private Pool" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control as any}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-slate-700">Listing Type *</FormLabel>
                        <FormControl>
                          <select
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...field}
                          >
                            <option value="SALE">For Sale</option>
                            <option value="RENT">For Rent</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control as any}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-slate-700">
                          {form.watch('type') === 'RENT' ? 'Rent Price (₹/month) *' : 'Sale Price (₹) *'}
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="e.g. 45000"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="md:col-span-2">
                    <FormField
                      control={form.control as any}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold text-slate-700">Detailed Description</FormLabel>
                          <FormControl>
                            <textarea
                              className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                              placeholder="Describe unique aspects, nearby transits, neighborhood..."
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Location & Address */}
              <div className="space-y-5">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">2. Location Details</h3>
                <div className="grid grid-cols-1 gap-6">
                  <FormField
                    control={form.control as any}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-slate-700">Full Location / Address *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. ECR, Chennai or Koramangala, Bangalore" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Section 3: Physical Attributes */}
              <div className="space-y-5">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">3. Physical Attributes</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <FormField
                    control={form.control as any}
                    name="bedrooms"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-slate-700">Bedrooms</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="e.g. 3"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value, 10) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control as any}
                    name="bathrooms"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-slate-700">Bathrooms</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="e.g. 2"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value, 10) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control as any}
                    name="area"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-slate-700">Area (Sq. Ft.)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="e.g. 1800"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control as any}
                    name="furnishingStatus"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-3">
                        <FormLabel className="font-bold text-slate-700">Furnishing Status</FormLabel>
                        <FormControl>
                          <select
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...field}
                          >
                            <option value="UNFURNISHED">Unfurnished</option>
                            <option value="SEMI_FURNISHED">Semi-Furnished</option>
                            <option value="FULLY_FURNISHED">Fully Furnished</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Section 4: Amenities & Features */}
              <div className="space-y-5">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">4. Amenities & Features</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {AVAILABLE_AMENITIES.map((amenity) => {
                    const isSelected = selectedAmenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => handleAmenityToggle(amenity)}
                        className={`p-3 rounded-lg border text-left text-sm font-semibold transition-all ${
                          isSelected
                            ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-sm'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {amenity}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 5: Financial & Legal Info */}
              <div className="space-y-5">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">5. Financial & Legal Info</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <FormField
                    control={form.control as any}
                    name="maintenanceFees"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-slate-700">Monthly Maintenance (₹)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="e.g. 5000"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control as any}
                    name="taxes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-slate-700">Annual Property Tax (₹)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="e.g. 15000"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control as any}
                    name="ownershipType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-slate-700">Ownership Type</FormLabel>
                        <FormControl>
                          <select
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...field}
                          >
                            <option value="FREEHOLD">Freehold</option>
                            <option value="LEASEHOLD">Leasehold</option>
                            <option value="COOPERATIVE">Cooperative Society</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Section 6: Media Links & Contacts */}
              <div className="space-y-5">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">6. Media & Contact Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <FormField
                      control={form.control as any}
                      name="virtualTourUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold text-slate-700">Virtual Tour Link (YouTube / Matterport)</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. https://youtube.com/watch?v=..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control as any}
                    name="contactName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-slate-700">Contact Person Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. John Seller" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control as any}
                    name="contactPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-slate-700">Contact Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. +91 98765 43210" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="md:col-span-2">
                    <FormField
                      control={form.control as any}
                      name="contactEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold text-slate-700">Contact Email</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="e.g. seller@realnest.in" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* Section 7: Gallery & Photos */}
              <div className="space-y-5">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2 flex items-center gap-2">
                  <ImageIcon size={20} className="text-[#FF385C]" />
                  7. Property Gallery & Photos
                </h3>

                {mode === 'create' ? (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-500">
                      At least 5 photos are required for public listing approval. Choose how you want to add photos:
                    </p>

                    <FormField
                      control={form.control as any}
                      name="autoGenerateDummyImages"
                      render={({ field }) => (
                        <FormItem>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                            <div
                              onClick={() => field.onChange(true)}
                              className={`p-5 rounded-xl border-2 cursor-pointer flex flex-col gap-3 transition-all ${
                                field.value === true
                                  ? 'border-[#FF385C] bg-rose-50/40 shadow-md shadow-rose-500/10'
                                  : 'border-slate-200 hover:border-slate-300 bg-white'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`p-2.5 rounded-lg ${field.value === true ? 'bg-[#FF385C] text-white' : 'bg-slate-100 text-slate-600'}`}>
                                  <Sparkles size={20} />
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-800 text-sm">Auto-Attach Sample Photos</h4>
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Instant</span>
                                </div>
                              </div>
                              <p className="text-xs text-slate-500 leading-relaxed">
                                Automatically attach 5 curated luxury real estate gallery photos. Your listing will be published immediately.
                              </p>
                            </div>

                            <div
                              onClick={() => field.onChange(false)}
                              className={`p-5 rounded-xl border-2 cursor-pointer flex flex-col gap-3 transition-all ${
                                field.value === false
                                  ? 'border-[#FF385C] bg-rose-50/40 shadow-md shadow-rose-500/10'
                                  : 'border-slate-200 hover:border-slate-300 bg-white'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`p-2.5 rounded-lg ${field.value === false ? 'bg-[#FF385C] text-white' : 'bg-slate-100 text-slate-600'}`}>
                                  <UploadCloud size={20} />
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-800 text-sm">Upload Custom Photos</h4>
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">Manual</span>
                                </div>
                              </div>
                              <p className="text-xs text-slate-500 leading-relaxed">
                                We will first save your core listing details, then redirect you directly to our drag & drop photo upload screen.
                              </p>
                            </div>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                ) : (
                  property && (
                    <div className="space-y-4">
                      {property.images.length < 5 && (
                        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs p-3 rounded-lg flex items-center gap-2">
                          <span>⚠️ Note: At least 5 images are required before this listing can be approved by the admin. Currently: {property.images.length} / 5.</span>
                        </div>
                      )}
                      <div className="pt-1">
                        <ImageUpload propertyId={property.id} images={property.images} />
                      </div>
                    </div>
                  )
                )}
              </div>

              <div className="flex items-center justify-end gap-4 border-t border-slate-100 pt-6 mt-8">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-xl font-semibold text-sm text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={mutation.isPending}
                  className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-bold text-sm bg-[#FF385C] hover:bg-[#e0314f] text-white shadow-lg shadow-rose-500/20 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                >
                  {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {mode === 'create' ? (
                    form.watch('autoGenerateDummyImages') ? (
                      <>
                        <Sparkles size={18} />
                        Submit Listing & Attach Sample Photos
                      </>
                    ) : (
                      <>
                        <UploadCloud size={18} />
                        Save & Continue to Photo Upload
                      </>
                    )
                  ) : (
                    <>
                      <Save size={18} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
