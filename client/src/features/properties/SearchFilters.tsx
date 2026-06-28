import { useState, useEffect } from 'react';
import { SearchParams, PropertyType } from '../../lib/types';
import { Search, MapPin, IndianRupee, Tag, RotateCcw } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';

interface SearchFiltersProps {
  initialFilters: SearchParams;
  onSearch: (filters: SearchParams) => void;
}

export function SearchFilters({ initialFilters, onSearch }: SearchFiltersProps) {
  const [keyword, setKeyword] = useState(initialFilters.keyword || '');
  const [location, setLocation] = useState(initialFilters.location || '');
  const [type, setType] = useState<PropertyType | ''>(initialFilters.type || '');
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice?.toString() || '');
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice?.toString() || '');

  useEffect(() => {
    setKeyword(initialFilters.keyword || '');
    setLocation(initialFilters.location || '');
    setType(initialFilters.type || '');
    setMinPrice(initialFilters.minPrice?.toString() || '');
    setMaxPrice(initialFilters.maxPrice?.toString() || '');
  }, [initialFilters]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      keyword: keyword || undefined,
      location: location || undefined,
      type: type || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      page: 0,
    });
  };

  const handleClear = () => {
    setKeyword('');
    setLocation('');
    setType('');
    setMinPrice('');
    setMaxPrice('');
    onSearch({ page: 0 });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Keyword */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-bold text-slate-700">Search Keywords</label>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. Villa, Apartment, Garden"
            className="pl-9"
          />
        </div>
      </div>

      {/* Location */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-bold text-slate-700">Location</label>
        <div className="relative">
          <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Chennai, Bangalore"
            className="pl-9"
          />
        </div>
      </div>

      {/* Type */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-bold text-slate-700">Listing Type</label>
        <div className="relative">
          <Tag size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as PropertyType | '')}
            className="flex h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
          >
            <option value="">All Types</option>
            <option value="SALE">For Sale</option>
            <option value="RENT">For Rent</option>
          </select>
        </div>
      </div>

      {/* Price Range */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-bold text-slate-700">Price Range (₹)</label>
        <div className="grid grid-cols-2 gap-4">
          <div className="relative">
            <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              type="number"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min"
              className="pl-8"
            />
          </div>
          <div className="relative">
            <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max"
              className="pl-8"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between gap-3 pt-4 border-t border-slate-100">
        <Button type="button" variant="outline" onClick={handleClear} className="w-full font-bold">
          <RotateCcw size={16} className="mr-2" />
          Clear
        </Button>
        <Button type="submit" className="w-full bg-navy hover:bg-navy-light text-white font-bold">
          Show homes
        </Button>
      </div>
    </form>
  );
}
