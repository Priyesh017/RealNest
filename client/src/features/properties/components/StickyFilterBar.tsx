import { BadgeDollarSign, MapPin, RotateCcw, Building2 } from "lucide-react";
import { FilterDropdown } from "./FilterDropdown";
import { NestedLocationSelector } from "./NestedLocationSelector";
import { MoreFiltersModal } from "./MoreFiltersModal";
import { SearchParams } from "../../../lib/types";
import { PricePreset } from "../constants/pricePresets";

interface StickyFilterBarProps {
  filters: SearchParams;
  pricePresets: PricePreset[];
  handlePricePreset: (min?: number, max?: number) => void;
  locationInput: string;
  setLocationInput: (val: string) => void;
  handleSearch: (newFilters: Partial<SearchParams>) => void;
  isFilterOpen: boolean;
  setIsFilterOpen: (open: boolean) => void;
  modalKeyword: string;
  setModalKeyword: (val: string) => void;
  modalMinPrice: number | undefined;
  setModalMinPrice: (val: number | undefined) => void;
  modalMaxPrice: number | undefined;
  setModalMaxPrice: (val: number | undefined) => void;
  clearFilters: () => void;
  totalElements?: number;
}

export function StickyFilterBar({
  filters,
  pricePresets,
  handlePricePreset,
  locationInput,
  setLocationInput,
  handleSearch,
  isFilterOpen,
  setIsFilterOpen,
  modalKeyword,
  setModalKeyword,
  modalMinPrice,
  setModalMinPrice,
  modalMaxPrice,
  setModalMaxPrice,
  clearFilters,
  totalElements,
}: StickyFilterBarProps) {
  const hasFilters = !!(
    filters.type ||
    filters.location ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.keyword
  );

  return (
    <div className="sticky top-16 z-40 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3 flex-wrap xl:flex-nowrap overflow-visible">
        {/* Left/Center Filters Container */}
        <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap mx-auto sm:mx-0">
          {/* Price Range */}
          <FilterDropdown
            label={
              filters.minPrice || filters.maxPrice
                ? `₹${filters.minPrice ? Math.round(filters.minPrice / 100000) + "L" : "0"} – ${filters.maxPrice ? Math.round(filters.maxPrice / 100000) + "L" : "∞"}`
                : "Price Range"
            }
            icon={<BadgeDollarSign size={14} />}
            active={!!(filters.minPrice || filters.maxPrice)}
          >
            {(onClose) => (
              <>
                {pricePresets.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => {
                      handlePricePreset(p.min, p.max);
                      onClose();
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition-colors"
                  >
                    {p.label}
                  </button>
                ))}
                <div className="border-t border-slate-100 mt-1 pt-1">
                  <button
                    onClick={() => {
                      handlePricePreset(undefined, undefined);
                      onClose();
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-600 rounded-xl flex items-center gap-1.5"
                  >
                    <RotateCcw size={11} /> Clear price
                  </button>
                </div>
              </>
            )}
          </FilterDropdown>

          {/* Location */}
          <FilterDropdown
            label={filters.location || "Location"}
            icon={<MapPin size={14} />}
            active={!!filters.location}
          >
            {(onClose) => (
              <NestedLocationSelector
                value={filters.location || ""}
                onSelect={(loc) => {
                  setLocationInput(loc || "");
                  handleSearch({ location: loc });
                }}
                onClose={onClose}
              />
            )}
          </FilterDropdown>

          {/* More Filters */}
          <MoreFiltersModal
            isFilterOpen={isFilterOpen}
            setIsFilterOpen={setIsFilterOpen}
            filters={filters}
            modalKeyword={modalKeyword}
            setModalKeyword={setModalKeyword}
            modalMinPrice={modalMinPrice}
            setModalMinPrice={setModalMinPrice}
            modalMaxPrice={modalMaxPrice}
            setModalMaxPrice={setModalMaxPrice}
            handleSearch={handleSearch}
            clearFilters={clearFilters}
          />
        </div>

        <div className="flex items-center gap-4">
          {/* Clear Filters Button */}
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-full transition-all border border-rose-200 shrink-0 cursor-pointer shadow-sm"
            >
              <RotateCcw size={12} />
              Clear Filters
            </button>
          )}
          {/* Right side: Listing Count */}
          <div className="hidden sm:flex items-center gap-2 bg-slate-100/80 px-3.5 py-1.5 rounded-full border border-slate-200/60 shrink-0">
            <Building2 size={13} className="text-slate-500" />
            <span className="text-xs font-bold text-slate-700">
              {totalElements !== undefined
                ? `${totalElements.toLocaleString()} Listings`
                : "Listings"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
