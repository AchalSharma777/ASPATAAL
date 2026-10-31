import { useEffect, useState } from 'react';
import { ImageIcon, Loader2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { FacilityPhoto } from '@/lib/types';

interface PhotoGalleryProps {
  facilityId: string;
}

export function PhotoGallery({ facilityId }: PhotoGalleryProps) {
  const [photos, setPhotos] = useState<FacilityPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      setPhotos([]);
      setUrls({});
      const { data, error: queryError } = await supabase
        .from('facility_photos')
        .select('*')
        .eq('facility_id', facilityId)
        .order('category, created_at');

      if (queryError) {
        setError(queryError.message);
        setLoading(false);
        return;
      }

      const photoList = (data as FacilityPhoto[]) ?? [];
      setPhotos(photoList);

      const signedUrls = await Promise.all(photoList.map(async (photo) => {
        const { data: urlData, error: urlError } = await supabase.storage
          .from('facility-photos')
          .createSignedUrl(photo.storage_path, 3600);
        return { photoId: photo.id, signedUrl: urlData?.signedUrl, error: urlError };
      }));
      const urlMap: Record<string, string> = {};
      for (const result of signedUrls) {
        if (result.signedUrl) urlMap[result.photoId] = result.signedUrl;
        if (result.error) setError(`Could not load a facility photo: ${result.error.message}`);
      }
      setUrls(urlMap);
      setLoading(false);
    })();
  }, [facilityId]);

  const campusPhotos = photos.filter((p) => p.category === 'campus');
  const roomPhotos = photos.filter((p) => p.category === 'rooms');

  if (loading) {
    return (
      <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-amber-500 dark:text-amber-400">
            <ImageIcon size={20} />
          </div>
          <h2 className="font-bold text-gray-900 dark:text-white">Photo Gallery</h2>
        </div>
        <div className="flex items-center justify-center py-8">
          <Loader2 size={24} className="animate-spin text-amber-400" />
        </div>
      </section>
    );
  }

  if (photos.length === 0 && !error) return null;

  const renderGroup = (label: string, group: FacilityPhoto[]) => {
    if (group.length === 0) return null;
    return (
      <div>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">{label}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {group.map((photo, idx) => (
            <button
              key={photo.id}
              onClick={() => urls[photo.id] && setLightbox(urls[photo.id])}
              className="group relative aspect-video rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 cursor-pointer animate-scale-in"
              style={{ animationDelay: `${idx * 60}ms`, animationFillMode: 'backwards' }}
            >
              {urls[photo.id] ? (
                <img
                  src={urls[photo.id]}
                  alt={photo.caption || label}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <ImageIcon size={24} />
                </div>
              )}
              {photo.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                  <p className="text-xs text-white truncate">{photo.caption}</p>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 transition-colors duration-300">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-amber-500 dark:text-amber-400">
            <ImageIcon size={20} />
          </div>
          <h2 className="font-bold text-gray-900 dark:text-white">Photo Gallery</h2>
        </div>
        {error && (
          <p className="mb-4 text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>
        )}
        <div className="space-y-6">
          {renderGroup('Campus', campusPhotos)}
          {renderGroup('Rooms', roomPhotos)}
        </div>
      </section>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setLightbox(null)}
        >
          <button className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors">
            <X size={28} />
          </button>
          <img src={lightbox} alt="Facility photo" className="max-w-full max-h-[90vh] rounded-xl object-contain animate-scale-in" />
        </div>
      )}
    </>
  );
}
