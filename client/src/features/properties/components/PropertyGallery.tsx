import { Image as ImageIcon, ArrowLeft } from 'lucide-react';
import { PropertyImage } from '../../../lib/types';

interface PropertyGalleryProps {
  title: string;
  images: PropertyImage[];
  showAllPhotos: boolean;
  setShowAllPhotos: (val: boolean) => void;
}

export function PropertyGallery({
  title,
  images,
  showAllPhotos,
  setShowAllPhotos,
}: PropertyGalleryProps) {
  return (
    <>
      <div className="relative mb-10 group">
        <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-2 h-[300px] md:h-[500px] rounded-xl overflow-hidden">
          {/* Main Image */}
          <div className="md:col-span-2 md:row-span-2 relative h-full">
            <img
              src={images[0]?.url}
              alt={title}
              className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
            />
          </div>
          {/* Secondary Images */}
          {images.slice(1, 5).map((img, idx) => (
            <div key={img.id} className="hidden md:block relative h-full">
              <img
                src={img.url}
                alt={`${title} - photo ${idx + 2}`}
                className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
              />
            </div>
          ))}
          {/* Fill empty spots if less than 5 images */}
          {images.length < 5 &&
            Array.from({ length: 5 - images.length }).map((_, idx) => (
              <div
                key={`empty-${idx}`}
                className="hidden md:block bg-slate-100 h-full w-full"
              />
            ))}
        </div>

        <button
          onClick={() => setShowAllPhotos(true)}
          className="absolute bottom-4 right-4 bg-white/95 hover:bg-white text-slate-900 font-bold px-4 py-2.5 rounded-xl border border-slate-200 shadow-lg transition-all flex items-center gap-2 text-xs cursor-pointer"
        >
          <ImageIcon size={16} />
          Show all photos
        </button>
      </div>

      {/* Fullscreen Photo Modal */}
      {showAllPhotos && (
        <div className="fixed inset-0 bg-white z-50 overflow-y-auto page-container py-8">
          <button
            onClick={() => setShowAllPhotos(false)}
            className="fixed top-8 left-8 p-2 hover:bg-slate-100 rounded-full transition-colors bg-white shadow-sm border"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="max-w-3xl mx-auto flex flex-col gap-4 mt-12">
            {images.map((img) => (
              <img
                key={img.id}
                src={img.url}
                alt=""
                className="w-full rounded-xl shadow-md border"
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
