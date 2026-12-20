import React, { useState } from 'react';
import { X } from 'lucide-react';
import { PHOTOS } from '../../data/portfolioData';
import { PhotoItem } from '../../types/portfolio';

interface PhotosAppProps {
  layout: 'compact' | 'expanded';
  capturedPhotos?: PhotoItem[];
}

const ALBUMS: ('All' | PhotoItem['album'])[] = [
  'All',
  'Architecture',
  'Travel',
  'Hardware',
  'Studio',
];

export const PhotosApp: React.FC<PhotosAppProps> = ({
  layout,
  capturedPhotos = [],
}) => {
  const [album, setAlbum] = useState<'All' | PhotoItem['album']>('All');
  const [activePhoto, setActivePhoto] = useState<PhotoItem | null>(null);

  const allPhotos = [...capturedPhotos, ...PHOTOS];
  const visiblePhotos =
    album === 'All' ? allPhotos : allPhotos.filter((p) => p.album === album);

  return (
    <div className="relative h-full flex flex-col">
      <div className="p-4 space-y-3.5 flex-1 overflow-y-auto ios-scroll">
        {/* Album Filter */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-white/[0.06] overflow-x-auto">
          {ALBUMS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setAlbum(item)}
              className={`px-2.5 py-1 rounded-lg text-[11.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                album === item
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Masonry / Responsive Photo Grid */}
        <div
          className={`grid gap-2.5 ${
            layout === 'expanded' ? 'grid-cols-3' : 'grid-cols-2'
          }`}
        >
          {visiblePhotos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActivePhoto(photo)}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 text-left"
            >
              <img
                src={photo.image}
                alt={photo.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-85" />
              <div className="absolute inset-x-0 bottom-0 p-2.5 text-white">
                <div className="text-[11.5px] font-semibold truncate">{photo.title}</div>
                <div className="text-[10px] text-white/75 truncate">{photo.location}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen EXIF Lightbox */}
      {activePhoto && (
        <div className="absolute inset-0 z-30 bg-black/95 text-white flex flex-col justify-between p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">{activePhoto.title}</div>
              <div className="text-[11px] text-white/60">
                {activePhoto.location} · {activePhoto.date}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              aria-label="Close photo"
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 min-h-0 my-3 flex items-center justify-center">
            <img
              src={activePhoto.image}
              alt={activePhoto.title}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-full rounded-xl object-contain"
            />
          </div>

          <div className="border-t border-white/15 pt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/75 tabular-nums">
            <span>
              {activePhoto.camera} · {activePhoto.lens}
            </span>
            <span className="font-code text-white/90">{activePhoto.settings}</span>
          </div>
        </div>
      )}
    </div>
  );
};
