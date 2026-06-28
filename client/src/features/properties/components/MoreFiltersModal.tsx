import { SlidersHorizontal, RotateCcw } from "lucide-react";
import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../components/ui/dialog";
import { SearchParams } from "../../../lib/types";

interface MoreFiltersModalProps {
  isFilterOpen: boolean;
  setIsFilterOpen: (open: boolean) => void;
  filters: SearchParams;
  modalKeyword: string;
  setModalKeyword: (val: string) => void;
  modalMinPrice: number | undefined;
  setModalMinPrice: (val: number | undefined) => void;
  modalMaxPrice: number | undefined;
  setModalMaxPrice: (val: number | undefined) => void;
  handleSearch: (newFilters: Partial<SearchParams>) => void;
  clearFilters: () => void;
}

export function MoreFiltersModal({
  isFilterOpen,
  setIsFilterOpen,
  filters,
  modalKeyword,
  setModalKeyword,
  modalMinPrice,
  setModalMinPrice,
  modalMaxPrice,
  setModalMaxPrice,
  handleSearch,
  clearFilters,
}: MoreFiltersModalProps) {
  return (
    <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
      <DialogTrigger asChild>
        <button
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition-all shrink-0 ${
            filters.keyword || filters.minPrice || filters.maxPrice
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
          }`}
        >
          <SlidersHorizontal size={13} />
          More Filters
          {(filters.keyword || filters.minPrice || filters.maxPrice) && (
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
          )}
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[440px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-center pb-3 border-b">
            Refine Your Search
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-5 px-1 pt-2">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold uppercase text-slate-500 tracking-wider">
              Keywords
            </label>
            <input
              type="text"
              placeholder="Villa, Sea view, Pool, Furnished..."
              value={modalKeyword}
              onChange={(e) => setModalKeyword(e.target.value)}
              className="form-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                Min Price (₹)
              </label>
              <input
                type="number"
                placeholder="0"
                value={modalMinPrice ?? ""}
                onChange={(e) =>
                  setModalMinPrice(
                    e.target.value ? Number(e.target.value) : undefined,
                  )
                }
                className="form-input"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                Max Price (₹)
              </label>
              <input
                type="number"
                placeholder="Any"
                value={modalMaxPrice ?? ""}
                onChange={(e) =>
                  setModalMaxPrice(
                    e.target.value ? Number(e.target.value) : undefined,
                  )
                }
                className="form-input"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <Button
              onClick={() => {
                handleSearch({
                  keyword: modalKeyword.trim() || undefined,
                  minPrice: modalMinPrice,
                  maxPrice: modalMaxPrice,
                });
                setIsFilterOpen(false);
              }}
              className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl"
            >
              Apply
            </Button>
            <Button
              variant="outline"
              onClick={clearFilters}
              className="rounded-xl font-semibold"
            >
              <RotateCcw size={13} className="mr-1" /> Reset
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
