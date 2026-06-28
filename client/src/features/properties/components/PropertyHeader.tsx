import { Share, Heart } from 'lucide-react';
import { Property } from '../../../lib/types';

interface PropertyHeaderProps {
  property: Property;
}

export function PropertyHeader({ property }: PropertyHeaderProps) {
  return (
    <div className="mb-6 flex justify-between items-end">
      <div>
        <h1 className="text-2xl md:text-[1.75rem] font-bold text-slate-900 leading-snug font-heading mb-1">
          {property.title}
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 font-medium mt-2">
          <span className="flex items-center gap-1 text-slate-700 underline underline-offset-2">
            {property.location}
          </span>
          <span>·</span>
          <span className="capitalize">{property.type.toLowerCase()}</span>
          {property.status !== 'APPROVED' && (
            <>
              <span>·</span>
              <span className="text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md text-[12px] font-bold">
                {property.status}
              </span>
            </>
          )}
        </div>
      </div>
      <div className="hidden md:flex gap-4 pb-1">
        <button className="flex items-center gap-2 text-slate-600 hover:bg-slate-100 px-3 py-1.5 rounded-lg font-semibold text-sm transition-colors underline underline-offset-2">
          <Share size={16} />
          Share
        </button>
        <button className="flex items-center gap-2 text-slate-600 hover:bg-slate-100 px-3 py-1.5 rounded-lg font-semibold text-sm transition-colors underline underline-offset-2">
          <Heart size={16} />
          Save
        </button>
      </div>
    </div>
  );
}
