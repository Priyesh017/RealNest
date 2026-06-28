import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadImage, deleteImage } from './api';
import { PropertyImage } from '../../lib/types';
import { Spinner } from '../../components/ui/Spinner';
import { Upload, Trash2, ShieldAlert } from 'lucide-react';

interface ImageUploadProps {
  propertyId: string;
  images: PropertyImage[];
}

export function ImageUpload({ propertyId, images }: ImageUploadProps) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadImage(propertyId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['property', propertyId] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      setErrorMsg(null);
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to upload image';
      setErrorMsg(msg);
    },
    onSettled: () => {
      setUploadingFile(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (imageId: string) => deleteImage(propertyId, imageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['property', propertyId] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      setErrorMsg(null);
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to delete image';
      setErrorMsg(msg);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (images.length >= 10) {
      setErrorMsg('You can upload a maximum of 10 images per listing.');
      return;
    }

    setUploadingFile(true);
    uploadMutation.mutate(files[0]);
    e.target.value = ''; // Reset file input
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <div>
          <h4 className="font-bold text-slate-700 font-sans text-sm">Listing Images</h4>
          <p className="text-xs text-slate-400">Upload up to 10 images (JPEG, PNG, WebP. Max 10MB each)</p>
        </div>
        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
          {images.length} / 10
        </span>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-lg text-xs flex items-center gap-2">
          <ShieldAlert size={16} className="flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Grid of uploaded images */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {images.map((img) => (
            <div key={img.id} className="relative aspect-video rounded-lg overflow-hidden group border border-slate-100 bg-slate-50">
              <img src={img.url} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex justify-center items-center">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this image?')) {
                      deleteMutation.mutate(img.id);
                    }
                  }}
                  disabled={deleteMutation.isPending}
                  className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 hover:scale-105 transition-all disabled:opacity-50"
                  title="Delete image"
                >
                  {deleteMutation.isPending && deleteMutation.variables === img.id ? (
                    <Spinner size={16} />
                  ) : (
                    <Trash2 size={16} />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload button box */}
      <div className="mt-2">
        <label className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
          uploadingFile
            ? 'border-[var(--color-navy-light)] bg-slate-50'
            : 'border-slate-300 hover:border-[var(--color-navy-light)] hover:bg-slate-50/50'
        }`}>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={uploadingFile || images.length >= 10}
            className="hidden"
          />
          {uploadingFile ? (
            <>
              <Spinner size={24} />
              <span className="text-xs font-semibold text-slate-500">Uploading to Cloudinary...</span>
            </>
          ) : (
            <>
              <Upload size={24} className="text-slate-400" />
              <span className="text-xs font-semibold text-slate-600">Click to upload an image</span>
            </>
          )}
        </label>
      </div>
    </div>
  );
}
