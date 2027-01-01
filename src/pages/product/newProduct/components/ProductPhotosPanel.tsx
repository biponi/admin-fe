// Thumbnail + gallery. Photos only: the size chart lives in SizeGuidePanel so
// the two can't be mixed up. Presentational: the page owns state and handlers.
import React from "react";
import { ImagePlus, Plus, Ruler, Upload, X } from "lucide-react";
import { Input } from "../../../../components/ui/input";

const MAX_GALLERY = 6;

interface ProductPhotosPanelProps {
  thumbnailSrc?: string;
  thumbnailRef: React.Ref<HTMLInputElement>;
  onThumbnailChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onThumbnailPick: () => void;
  gallerySrcs: string[];
  galleryRef: React.Ref<HTMLInputElement>;
  galleryMultiple?: boolean;
  onGalleryChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onGalleryPick: () => void;
  onGalleryRemove: (index: number) => void;
  onOpenSizeGuide: () => void;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export const ProductPhotosPanel: React.FC<ProductPhotosPanelProps> = ({
  thumbnailSrc,
  thumbnailRef,
  onThumbnailChange,
  onThumbnailPick,
  gallerySrcs,
  galleryRef,
  galleryMultiple = false,
  onGalleryChange,
  onGalleryPick,
  onGalleryRemove,
  onOpenSizeGuide,
}) => {
  const count = gallerySrcs.length;
  const spareSlots = Math.max(0, MAX_GALLERY - count - 1);

  return (
    <section className='space-y-5'>
      <div className='grid gap-8 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]'>
      <Input
        id='picture-thumbnail'
        type='file'
        className='hidden'
        ref={thumbnailRef}
        name='thumbnail'
        accept='.png, .jpg, .jpeg'
        onChange={onThumbnailChange}
      />
      <Input
        id='picture-additional'
        type='file'
        className='hidden'
        ref={galleryRef}
        name='images'
        accept='.png, .jpg, .jpeg'
        multiple={galleryMultiple}
        onChange={onGalleryChange}
      />
        {/* Thumbnail */}
        <div className='space-y-3'>
          <div>
            <h3 className='text-base font-semibold text-foreground'>
              Thumbnail
            </h3>
            <p className='text-sm text-muted-foreground'>
              Shown in listings, search and cart.
            </p>
          </div>
          <button
            type='button'
            onClick={onThumbnailPick}
            aria-label={thumbnailSrc ? "Change thumbnail" : "Upload thumbnail"}
            className={`group relative block aspect-square w-full overflow-hidden rounded-xl ${focusRing} ${
              thumbnailSrc
                ? "border border-border bg-muted"
                : "border-2 border-dashed border-border bg-muted/40 transition-colors hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30"
            }`}>
            {thumbnailSrc ? (
              <>
                <img
                  alt='Product thumbnail'
                  className='h-full w-full object-cover'
                  src={thumbnailSrc}
                />
                <span className='absolute inset-x-3 bottom-3 flex h-9 items-center justify-center gap-2 rounded-lg bg-black/70 text-sm font-medium text-white transition-colors group-hover:bg-black/85'>
                  <Upload className='h-4 w-4' />
                  Change thumbnail
                </span>
              </>
            ) : (
              <span className='flex h-full flex-col items-center justify-center gap-2 px-6 text-center'>
                <ImagePlus className='h-7 w-7 text-indigo-600 dark:text-indigo-400' />
                <span className='text-sm font-medium text-foreground'>
                  Upload thumbnail
                </span>
                <span className='text-xs text-muted-foreground'>
                  Square PNG or JPG works best
                </span>
              </span>
            )}
          </button>
        </div>

        {/* Gallery */}
        <div className='space-y-3'>
          <div className='flex items-start justify-between gap-3'>
            <div>
              <h3 className='text-base font-semibold text-foreground'>
                Gallery
              </h3>
              <p className='text-sm text-muted-foreground'>
                More angles and details for the product page.
              </p>
            </div>
            <span className='shrink-0 pt-0.5 text-sm tabular-nums text-muted-foreground'>
              {count} of {MAX_GALLERY}
            </span>
          </div>
          <div className='grid grid-cols-3 gap-3 lg:max-w-2xl'>
            {gallerySrcs.map((src, index) => (
              <div
                key={index}
                className='relative aspect-square overflow-hidden rounded-lg border border-border bg-muted'>
                <img
                  alt={`Gallery photo ${index + 1}`}
                  className='h-full w-full object-cover'
                  src={src}
                />
                <button
                  type='button'
                  onClick={() => onGalleryRemove(index)}
                  aria-label={`Remove gallery photo ${index + 1}`}
                  className={`absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-red-600 ${focusRing}`}>
                  <X className='h-4 w-4' />
                </button>
              </div>
            ))}
            {count < MAX_GALLERY && (
              <button
                type='button'
                onClick={onGalleryPick}
                className={`flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/30 dark:hover:text-indigo-400 ${focusRing}`}>
                <Plus className='h-5 w-5' />
                <span className='text-xs font-medium'>
                  {galleryMultiple ? "Add photos" : "Add photo"}
                </span>
              </button>
            )}
            {Array.from({ length: spareSlots }).map((_, index) => (
              <div
                key={`spare-${index}`}
                aria-hidden
                className='aspect-square rounded-lg bg-muted/50'
              />
            ))}
          </div>
          {count >= MAX_GALLERY && (
            <p className='text-sm text-muted-foreground'>
              The gallery is full. Remove a photo to add another.
            </p>
          )}
        </div>
      </div>

      {/* Signpost for the thing people used to upload here by mistake */}
      <div className='flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-muted/60 px-4 py-3 text-sm'>
        <Ruler className='h-4 w-4 shrink-0 text-muted-foreground' />
        <span className='text-muted-foreground'>
          Have a size or measurement chart? It doesn't go here.
        </span>
        <button
          type='button'
          onClick={onOpenSizeGuide}
          className={`rounded font-medium text-indigo-600 underline-offset-4 hover:underline dark:text-indigo-400 ${focusRing}`}>
          Open Size Guide
        </button>
      </div>
    </section>
  );
};
