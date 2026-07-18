import { FormEvent } from "react";
import {
  Sparkles,
  MapPin,
  X,
  Search,
  Building2,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";
import { FilterDropdown } from "./FilterDropdown";
import { NestedLocationSelector } from "./NestedLocationSelector";
import { SearchParams } from "../../../lib/types";

interface HeroBannerProps {
  filters: SearchParams;
  locationInput: string;
  setLocationInput: (val: string) => void;
  handleSearch: (newFilters: Partial<SearchParams>) => void;
  handleLocationSearch: (e: FormEvent) => void;
  handleTypeFilter: (type?: "SALE" | "RENT") => void;
  totalElements?: number;
}

export function HeroBanner({
  filters,
  locationInput,
  setLocationInput,
  handleSearch,
  handleLocationSearch,
  handleTypeFilter,
  totalElements,
}: HeroBannerProps) {
  return (
    <section className="relative bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#111827] text-white pt-[12%] pb-16 md:pb-24 overflow-hidden text-center">
      {/* Decorative glow blobs */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#FF385C]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-16 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center">
        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/15 rounded-full px-4 py-1.5 text-xs font-bold text-rose-300 mb-6">
          <Sparkles size={12} />
          India's Most Trusted Real Estate Platform
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight tracking-tight mb-5 max-w-4xl">
          Find Your Perfect{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF385C] to-[#FB7185]">
            {filters.type === "RENT"
              ? "Rental Home"
              : filters.type === "SALE"
                ? "Property to Buy"
                : "Dream Home"}
          </span>
        </h1>
        <p className="text-slate-300 text-base md:text-xl max-w-2xl mb-10 font-light leading-relaxed">
          Browse verified listings, reserve a holding deposit online, and move
          in with complete peace of mind.
        </p>

        {/* Hero Search */}
        <div className="flex flex-col sm:flex-row items-center gap-2 bg-white rounded-2xl sm:rounded-full shadow-2xl p-2.5 border border-slate-100 w-full max-w-3xl mx-auto text-left">
          {/* Location Dropdown */}
          <div className="w-full sm:w-auto flex items-center justify-center pl-2">
            <FilterDropdown
              label={filters.location || "Explore States / Cities"}
              icon={<MapPin size={18} className="text-[#FF385C]" />}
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
          </div>

          <div className="hidden sm:block h-8 w-[1px] bg-slate-200 shrink-0 mx-1" />

          {/* Search Input & Submit */}
          <form
            onSubmit={handleLocationSearch}
            className="flex items-center gap-2 flex-1 w-full pl-2 border-t sm:border-t-0 border-slate-100 pt-2 sm:pt-0"
          >
            <input
              type="text"
              placeholder="Search by neighborhood, landmark, or project name..."
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              className="flex-1 text-slate-800 placeholder:text-slate-400 text-sm md:text-base font-medium focus:outline-none bg-transparent py-2 min-w-0"
            />
            {locationInput && (
              <button
                type="button"
                onClick={() => {
                  setLocationInput("");
                  handleSearch({ location: undefined });
                }}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
                title="Clear search"
              >
                <X size={16} />
              </button>
            )}
            <button
              type="submit"
              className="bg-[#FF385C] hover:bg-[#e0314f] text-white font-bold px-7 py-3 rounded-xl sm:rounded-full text-sm md:text-base transition-all shadow-md hover:shadow-lg shrink-0 flex items-center gap-2 cursor-pointer"
            >
              <Search size={18} />
              <span>Search</span>
            </button>
          </form>
        </div>

        {/* Quick type filter pills */}
        <div className="flex justify-center gap-3 mt-6 flex-wrap">
          {[
            { label: "All Properties", type: undefined },
            { label: "For Sale", type: "SALE" as const },
            { label: "For Rent", type: "RENT" as const },
          ].map(({ label, type }) => (
            <button
              key={label}
              onClick={() => handleTypeFilter(type)}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold border transition-all ${
                filters.type === type
                  ? type === "SALE"
                    ? "bg-blue-500 text-white border-blue-500 shadow-lg shadow-blue-500/30"
                    : type === "RENT"
                      ? "bg-purple-500 text-white border-purple-500 shadow-lg shadow-purple-500/30"
                      : "bg-white text-[#0F172A] border-white shadow-lg"
                  : "bg-white/10 text-slate-300 border-white/20 hover:bg-white/20"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Stats Bar below hero search */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-14 w-full max-w-4xl pt-10 border-t border-white/10">
          {[
            {
              icon: <Building2 size={20} className="text-rose-400" />,
              value: totalElements !== undefined ? `${totalElements}+` : "—",
              label: "Verified Listings",
            },
            {
              icon: <TrendingUp size={20} className="text-blue-400" />,
              value: "50+",
              label: "Cities Covered",
            },
            {
              icon: <CheckCircle2 size={20} className="text-emerald-400" />,
              value: "100%",
              label: "Legal Verification",
            },
            {
              icon: <Sparkles size={20} className="text-amber-400" />,
              value: "200+",
              label: "Partner Agents",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center justify-center gap-1 p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm"
            >
              <div className="flex items-center gap-2">
                {stat.icon}
                <span className="text-xl font-extrabold text-white">
                  {stat.value}
                </span>
              </div>
              <span className="text-xs text-slate-400 font-medium">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
