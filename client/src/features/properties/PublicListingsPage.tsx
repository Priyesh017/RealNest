import { useSearch, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getProperties } from "./api";
import { addToCart, AddToCartData } from "../dashboard/cartApi";
import { SearchParams, PropertySummary } from "../../lib/types";
import { PropertyCard } from "./PropertyCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { useAuth } from "../auth/AuthProvider";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "../../components/ui/button";
import { useState, useEffect } from "react";
import { toast } from "../../lib/toast";

/* Subcomponents & Constants */
import { HeroBanner } from "./components/HeroBanner";
import { StickyFilterBar } from "./components/StickyFilterBar";
import { ReserveDialog } from "./components/ReserveDialog";
import {
  PRICE_PRESETS_SALE,
  PRICE_PRESETS_RENT,
} from "./constants/pricePresets";

export function PublicListingsPage() {
  const search = useSearch({ from: "/" });
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();

  const [locationInput, setLocationInput] = useState(search.location || "");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] =
    useState<PropertySummary | null>(null);

  /* ── Filters from URL ── */
  const filters: SearchParams = {
    page: search.page ?? 0,
    size: search.size ?? 12,
    type: search.type,
    location: search.location,
    minPrice: search.minPrice,
    maxPrice: search.maxPrice,
    keyword: search.keyword,
  };

  const [modalKeyword, setModalKeyword] = useState(filters.keyword || "");
  const [modalMinPrice, setModalMinPrice] = useState<number | undefined>(
    filters.minPrice,
  );
  const [modalMaxPrice, setModalMaxPrice] = useState<number | undefined>(
    filters.maxPrice,
  );

  useEffect(() => {
    if (isFilterOpen) {
      setModalKeyword(filters.keyword || "");
      setModalMinPrice(filters.minPrice);
      setModalMaxPrice(filters.maxPrice);
    }
  }, [isFilterOpen, filters.keyword, filters.minPrice, filters.maxPrice]);

  useEffect(() => {
    setLocationInput(filters.location || "");
  }, [filters.location]);

  /* ── Properties query ── */
  const { data, isLoading, error } = useQuery({
    queryKey: ["properties", filters],
    queryFn: () => getProperties(filters),
  });

  /* ── Add to cart mutation ── */
  const addToCartMutation = useMutation({
    mutationFn: (cartData: AddToCartData) => addToCart(cartData),
    onSuccess: () => {
      toast.success("Property added to your booking cart!");
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      setSelectedProperty(null);
    },
    onError: (err: any) => {
      const msg =
        err.response?.data?.message ||
        "Failed to add to cart. You might already have reserved this property.";
      toast.error(msg);
    },
  });

  /* ── Handlers ── */
  const handleSearch = (newFilters: Partial<SearchParams>) => {
    navigate({
      to: "/",
      search: (prev) => ({ ...prev, ...newFilters, page: 0 }),
      resetScroll: false,
    });
  };

  const handleLocationSearch = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch({ location: locationInput.trim() || undefined });
  };

  const handleTypeFilter = (type?: "SALE" | "RENT") => {
    navigate({
      to: "/",
      search: (prev) => ({ ...prev, type, page: 0 }),
      resetScroll: false,
    });
  };

  const handlePageChange = (newPage: number) => {
    navigate({ to: "/", search: (prev) => ({ ...prev, page: newPage }) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePricePreset = (min?: number, max?: number) => {
    handleSearch({ minPrice: min, maxPrice: max });
  };

  const handleReserve = (property: PropertySummary) => {
    if (!isAuthenticated) {
      navigate({ to: "/login" });
      return;
    }
    if (user?.role !== "CUSTOMER") {
      toast.info("Only customers can reserve properties.");
      return;
    }
    setSelectedProperty(property);
  };

  const clearFilters = () => {
    setLocationInput("");
    navigate({ to: "/", search: {}, resetScroll: false });
  };

  /* ── Derived ── */
  const currentPage = filters.page || 0;
  const totalPages = data?.totalPages || 0;
  const properties = data?.content || [];
  const hasFilters = !!(
    filters.type ||
    filters.location ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.keyword
  );
  const pricePresets =
    filters.type === "RENT" ? PRICE_PRESETS_RENT : PRICE_PRESETS_SALE;
  const canReserve = !isAuthenticated || user?.role === "CUSTOMER";

  return (
    <div className="flex flex-col min-h-screen bg-[#F1F5F9]">
      {/* Hero Banner Component */}
      <HeroBanner
        filters={filters}
        locationInput={locationInput}
        setLocationInput={setLocationInput}
        handleSearch={handleSearch}
        handleLocationSearch={handleLocationSearch}
        handleTypeFilter={handleTypeFilter}
        totalElements={data?.totalElements}
      />

      {/* Sticky Filter Bar Component */}
      <StickyFilterBar
        filters={filters}
        pricePresets={pricePresets}
        handlePricePreset={handlePricePreset}
        locationInput={locationInput}
        setLocationInput={setLocationInput}
        handleSearch={handleSearch}
        isFilterOpen={isFilterOpen}
        setIsFilterOpen={setIsFilterOpen}
        modalKeyword={modalKeyword}
        setModalKeyword={setModalKeyword}
        modalMinPrice={modalMinPrice}
        setModalMinPrice={setModalMinPrice}
        modalMaxPrice={modalMaxPrice}
        setModalMaxPrice={setModalMaxPrice}
        clearFilters={clearFilters}
        totalElements={data?.totalElements}
      />

      {/* Main Grid Container */}
      <div className="flex-1 max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="flex flex-col gap-3 animate-pulse bg-white p-4 rounded-2xl border border-slate-100"
              >
                <div className="bg-slate-200 aspect-[4/3] w-full rounded-xl" />
                <div className="h-5 bg-slate-200 w-1/2 rounded-lg" />
                <div className="h-4 bg-slate-200 w-3/4 rounded-lg" />
                <div className="h-4 bg-slate-200 w-2/3 rounded-lg" />
                <div className="h-10 bg-slate-200 w-full rounded-xl mt-1" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-rose-50 rounded-2xl border border-rose-100">
            <p className="text-rose-600 font-bold text-xl mb-2">
              Failed to load properties
            </p>
            <p className="text-rose-400 text-sm">
              Check your network connection and try again.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-6 py-2.5 rounded-full bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 transition-all"
            >
              Retry
            </button>
          </div>
        ) : properties.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-2xl border border-slate-100">
            <EmptyState
              heading="No properties match your search"
              subtitle="Try adjusting your filters or searching in a different area."
            />
            <Button
              variant="outline"
              onClick={clearFilters}
              className="mt-6 font-bold rounded-full"
            >
              <RotateCcw size={14} className="mr-1.5" />
              Reset Filters
            </Button>
          </div>
        ) : (
          <>
            {/* Active filter summary strip */}
            {hasFilters && (
              <div className="flex flex-wrap gap-2 mb-6 items-center">
                <span className="text-xs font-semibold text-slate-500">
                  Filtered by:
                </span>
                {filters.type && (
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      filters.type === "SALE"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-purple-100 text-purple-700"
                    }`}
                  >
                    {filters.type === "SALE" ? "🏷 For Sale" : "🔑 For Rent"}
                  </span>
                )}
                {filters.location && (
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                    📍 {filters.location}
                  </span>
                )}
                {(filters.minPrice || filters.maxPrice) && (
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                    ₹
                    {filters.minPrice
                      ? Math.round(filters.minPrice / 100000) + "L"
                      : "0"}{" "}
                    –{" "}
                    {filters.maxPrice
                      ? Math.round(filters.maxPrice / 100000) + "L"
                      : "∞"}
                  </span>
                )}
                {filters.keyword && (
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                    🔍 "{filters.keyword}"
                  </span>
                )}
                <span className="ml-auto text-xs text-slate-400 font-semibold">
                  {properties.length} of {data?.totalElements} shown
                </span>
              </div>
            )}

            {/* Property Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fadeIn">
              {properties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onReserve={canReserve ? handleReserve : undefined}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-3 mt-12 pt-8 border-t border-slate-200">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 0}
                  className="p-3 rounded-full border border-slate-200 hover:border-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>
                <div className="flex gap-1.5">
                  {[...Array(Math.min(totalPages, 7))].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => handlePageChange(i)}
                      className={`w-9 h-9 rounded-full font-bold text-sm flex items-center justify-center transition-all ${
                        i === currentPage
                          ? "bg-slate-900 text-white shadow-sm"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages - 1}
                  className="p-3 rounded-full border border-slate-200 hover:border-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Reserve Holding Dialog */}
      {selectedProperty && (
        <ReserveDialog
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
          onConfirm={(data) => addToCartMutation.mutate(data)}
          loading={addToCartMutation.isPending}
        />
      )}
    </div>
  );
}
