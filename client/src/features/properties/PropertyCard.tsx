import { Link } from '@tanstack/react-router';
import { MapPin, Bed, Bath, Maximize2, Star, Eye } from 'lucide-react';
import { PropertySummary } from '../../lib/types';
import { formatPrice } from '../../lib/formatters';

interface PropertyCardProps {
  property: PropertySummary;
  onReserve?: (property: PropertySummary) => void;
}

export function PropertyCard({ property, onReserve }: PropertyCardProps) {
  const imageUrl =
    property.primaryImageUrl ||
    'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80';

  const isSale = property.type === 'SALE';

  return (
    <div className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300">
      {/* Image with Overlay CTA */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={imageUrl}
          alt={property.title}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          loading="lazy"
        />

        {/* Type + Status pills */}
        <div className="absolute top-3 left-3 z-10 flex gap-1.5 items-center">
          <span
            className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full backdrop-blur-md shadow-sm tracking-wide ${
              isSale
                ? 'bg-blue-600/95 text-white'
                : 'bg-purple-600/95 text-white'
            }`}
          >
            {isSale ? 'FOR SALE' : 'FOR RENT'}
          </span>
          {property.status === 'PENDING' && (
            <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-amber-500/90 text-white backdrop-blur-md">
              PENDING
            </span>
          )}
        </div>

        {/* Verified star badge */}
        <div className="absolute top-3 right-3 z-10">
          <div className="bg-white/90 backdrop-blur-md rounded-full p-1.5 shadow-sm">
            <Star size={12} className="text-amber-400 fill-amber-400" />
          </div>
        </div>

        {/* Hover Overlay: Reserve Holding button */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-5 px-4 gap-2">
          {onReserve ? (
            <button
              onClick={(e) => {
                e.preventDefault();
                onReserve(property);
              }}
              className="flex-1 bg-[#FF385C] hover:bg-[#e0314f] text-white text-xs font-extrabold py-2.5 rounded-xl transition-all shadow-lg tracking-wide flex items-center justify-center gap-1.5"
            >
              Reserve Holding
            </button>
          ) : null}
          <Link
            to="/properties/$id"
            params={{ id: property.id }}
            className="flex items-center justify-center gap-1.5 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all border border-white/30"
          >
            <Eye size={13} />
            View
          </Link>
        </div>
      </div>

      {/* Card Body */}
      <Link
        to="/properties/$id"
        params={{ id: property.id }}
        className="flex flex-col flex-1 p-4 gap-2.5"
      >
        {/* Price + /mo badge */}
        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">
              {formatPrice(property.price)}
            </span>
            {!isSale && (
              <span className="text-xs text-slate-400 font-semibold">/mo</span>
            )}
          </div>
          {isSale && (
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest">
              SALE PRICE
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-bold text-slate-800 text-sm leading-snug line-clamp-2 group-hover:text-[#FF385C] transition-colors">
          {property.title}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <MapPin size={12} className="text-slate-300 shrink-0" />
          <span className="line-clamp-1">{property.location}</span>
        </div>

        {/* Specs row */}
        <div className="flex items-center gap-3 pt-2 border-t border-slate-100 text-slate-500 text-xs font-semibold">
          <span className="flex items-center gap-1">
            <Bed size={13} className="text-slate-300" />
            {property.bedrooms != null ? `${property.bedrooms} Beds` : '— Beds'}
          </span>
          <span className="w-px h-3 bg-slate-200" />
          <span className="flex items-center gap-1">
            <Bath size={13} className="text-slate-300" />
            {property.bathrooms != null ? `${property.bathrooms} Baths` : '— Baths'}
          </span>
          <span className="w-px h-3 bg-slate-200" />
          <span className="flex items-center gap-1">
            <Maximize2 size={12} className="text-slate-300" />
            {property.area ? `${property.area} sqft` : '—'}
          </span>
        </div>
      </Link>
    </div>
  );
}
