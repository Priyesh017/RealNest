import { Bed, Bath, Maximize, Image as ImageIcon, CheckCircle } from 'lucide-react';
import { Property } from '../../../lib/types';
import { formatDate } from '../../../lib/formatters';

interface PropertySpecsSectionProps {
  property: Property;
}

export function PropertySpecsSection({ property }: PropertySpecsSectionProps) {
  return (
    <div className="lg:col-span-2 flex flex-col gap-8">
      <div className="border-b border-slate-200 pb-6 flex justify-between items-center">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 font-heading">
            Entire {property.type.toLowerCase()} hosted by{' '}
            {property.contactName || 'Owner'}
          </h2>
          <p className="text-[15px] text-slate-500 mt-1">
            Listed on {formatDate(property.dateListed)}
          </p>
        </div>
        <div className="h-14 w-14 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-xl shrink-0">
          {property.contactName ? property.contactName[0].toUpperCase() : 'P'}
        </div>
      </div>

      {/* Quick Specs Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-2">
        <div className="border border-slate-150 p-4 rounded-xl flex items-center gap-3 bg-slate-50/50">
          <Bed className="text-slate-700 shrink-0" size={24} />
          <div>
            <span className="text-xs text-slate-400 block font-semibold uppercase">
              Bedrooms
            </span>
            <span className="text-base font-bold text-slate-700">
              {property.bedrooms || 'N/A'} Beds
            </span>
          </div>
        </div>

        <div className="border border-slate-150 p-4 rounded-xl flex items-center gap-3 bg-slate-50/50">
          <Bath className="text-slate-700 shrink-0" size={24} />
          <div>
            <span className="text-xs text-slate-400 block font-semibold uppercase">
              Bathrooms
            </span>
            <span className="text-base font-bold text-slate-700">
              {property.bathrooms || 'N/A'} Baths
            </span>
          </div>
        </div>

        <div className="border border-slate-150 p-4 rounded-xl flex items-center gap-3 bg-slate-50/50">
          <Maximize className="text-slate-700 shrink-0" size={24} />
          <div>
            <span className="text-xs text-slate-400 block font-semibold uppercase">
              Carpet Area
            </span>
            <span className="text-base font-bold text-slate-700">
              {property.area ? `${property.area} Sq.Ft` : 'N/A'}
            </span>
          </div>
        </div>

        <div className="border border-slate-150 p-4 rounded-xl flex items-center gap-3 bg-slate-50/50">
          <ImageIcon className="text-slate-700 shrink-0" size={24} />
          <div>
            <span className="text-xs text-slate-400 block font-semibold uppercase">
              Furnishing
            </span>
            <span className="text-base font-bold text-slate-700">
              {property.furnishingStatus?.replace('_', ' ') || 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* Detailed Description */}
      <div className="border-t border-slate-200 pt-6">
        <h3 className="text-xl font-bold text-slate-900 font-heading mb-3">
          About this space
        </h3>
        <p className="text-slate-600 text-base leading-relaxed whitespace-pre-line">
          {property.description || 'No description provided for this property.'}
        </p>
      </div>

      {/* Amenities Grid */}
      {property.amenities && property.amenities.length > 0 && (
        <div className="border-t border-slate-200 pt-6">
          <h3 className="text-xl font-bold text-slate-900 font-heading mb-4">
            What this place offers
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {property.amenities.map((amenity) => (
              <div
                key={amenity}
                className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm font-semibold text-slate-700"
              >
                <CheckCircle className="text-emerald-500 shrink-0" size={18} />
                <span>{amenity}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Virtual Tour */}
      {property.virtualTourUrl && (
        <div className="border-t border-slate-200 pt-6">
          <h3 className="text-xl font-bold text-slate-900 font-heading mb-3">
            Virtual Experience
          </h3>
          <a
            href={property.virtualTourUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-rose-600 hover:text-rose-700 font-bold text-base underline"
          >
            <span>🌐 Open Virtual Tour / Video Walkthrough</span>
          </a>
        </div>
      )}
    </div>
  );
}
