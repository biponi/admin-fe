import React, { useRef, useState } from "react";
import { Input } from "../ui/input";
import { Expand, Plus, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { ImageViewerDialog } from "./ImageViewerDialog";

interface VariantImageUploaderProps {
  variantId: string;
  variantName: string;
  images: (File | string)[];
  maxImages?: number;
  onImagesChange: (variantId: string, images: (File | string)[]) => void;
  disabled?: boolean;
  fallbackImages?: (File | string)[];
}

export const VariantImageUploader: React.FC<VariantImageUploaderProps> = ({
  variantId,
  variantName,
  images,
  maxImages = 2,
  onImagesChange,
  disabled = false,
  fallbackImages,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const lastTapRef = useRef<number>(0);

  // Sync preview URLs with images prop
  React.useEffect(() => {
    const newPreviews = images.map((image) => {
      if (typeof image === "string") {
        return image;
      } else {
        return URL.createObjectURL(image);
      }
    });

    setPreviewUrls(newPreviews);

    return () => {
      newPreviews.forEach((url) => {
        if (url.startsWith("blob:")) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [images, variantId]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    // Validate files
    const invalidFiles = files.filter(
      (file) => !file.type.startsWith("image/"),
    );
    if (invalidFiles.length > 0) {
      toast.error("Only image files are allowed");
      return;
    }

    const oversizedFiles = files.filter((file) => file.size > 10 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      toast.error("File size exceeds 10MB limit");
      return;
    }

    // Replace mode: at max, replace last image with new
    if (images.length >= maxImages) {
      const newImages = [...images];
      newImages[maxImages - 1] = files[0];
      onImagesChange(variantId, newImages);
      toast.success("Image replaced — click Save to apply");
    } else {
      // Add mode
      if (images.length + files.length > maxImages) {
        toast.error(`Maximum ${maxImages} images allowed per variant`);
        return;
      }
      const newImages = [...images, ...files];
      onImagesChange(variantId, newImages);
      toast.success(`${files.length} image(s) added — click Save to apply`);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onImagesChange(variantId, newImages);
    toast.success("Image removed — click Save to apply");
  };

  const handleUploadButtonClick = () => {
    fileInputRef.current?.click();
  };

  const getImageType = (image: File | string): "existing" | "new" => {
    return typeof image === "string" ? "existing" : "new";
  };

  const handleImageDoubleClick = (index: number) => {
    setViewerIndex(index);
    setViewerOpen(true);
  };

  const handleImageTouchEnd = (index: number) => {
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      setViewerIndex(index);
      setViewerOpen(true);
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

  const allImageUrls = previewUrls.filter((url) => url);

  const handleReplaceImage = () => {
    fileInputRef.current?.click();
  };

  const hasFallback = !!fallbackImages && fallbackImages.length > 0;

  return (
    <div className='space-y-2'>
      <div className='flex items-baseline justify-between gap-2'>
        <span className='text-xs font-medium text-foreground'>
          Variant photos
        </span>
        <span className='text-xs tabular-nums text-muted-foreground'>
          {images.length} of {maxImages}
        </span>
      </div>

      <Input
        ref={fileInputRef}
        type='file'
        accept='image/png, image/jpeg, image/jpg, image/webp'
        // At the limit the picker stays usable: one file replaces the last photo
        multiple={images.length < maxImages}
        onChange={handleImageUpload}
        disabled={disabled}
        className='hidden'
      />

      <div className='flex flex-wrap items-center gap-2'>
        {previewUrls.map((previewUrl, index) => (
          <div
            key={index}
            className='relative h-20 w-20 overflow-hidden rounded-lg border border-border bg-muted'>
            <img
              src={previewUrl}
              alt={`${variantName} ${index + 1}`}
              className='h-full w-full object-cover'
              onDoubleClick={() => handleImageDoubleClick(index)}
              onTouchEnd={() => handleImageTouchEnd(index)}
              title='Double-click to view full size'
            />
            {getImageType(images[index]) === "new" && (
              <span className='absolute bottom-1 left-1 rounded bg-indigo-600 px-1.5 py-0.5 text-[11px] font-medium leading-none text-white'>
                New
              </span>
            )}
            <button
              type='button'
              onClick={() => handleImageDoubleClick(index)}
              aria-label={`View ${variantName} photo ${index + 1}`}
              title='View full size'
              className='absolute bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'>
              <Expand className='h-3 w-3' />
            </button>
            {!disabled && (
              <button
                type='button'
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveImage(index);
                }}
                aria-label={`Remove ${variantName} photo ${index + 1}`}
                title='Remove image'
                className='absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'>
                <X className='h-3.5 w-3.5' />
              </button>
            )}
          </div>
        ))}

        {!disabled && images.length < maxImages && (
          <button
            type='button'
            onClick={handleUploadButtonClick}
            aria-label={`Add photos for ${variantName}`}
            className='flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-indigo-950/30 dark:hover:text-indigo-400'>
            <Plus className='h-4 w-4' />
            <span className='text-xs font-medium'>Add</span>
          </button>
        )}

        {!disabled && images.length >= maxImages && (
          <button
            type='button'
            onClick={handleReplaceImage}
            className='inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500'>
            <Upload className='h-3.5 w-3.5' />
            Replace
          </button>
        )}

        {/* What shoppers see until this variant gets its own photos */}
        {previewUrls.length === 0 && hasFallback && (
          <div className='flex items-center gap-2'>
            <div className='flex -space-x-2'>
              {fallbackImages!.slice(0, 3).map((img, idx) => (
                <img
                  key={idx}
                  src={typeof img === "string" ? img : URL.createObjectURL(img)}
                  alt=''
                  className='h-9 w-9 rounded-md border-2 border-background object-cover'
                />
              ))}
            </div>
            <span className='max-w-[9rem] text-xs text-muted-foreground'>
              Using {fallbackImages!.length} group or product photo
              {fallbackImages!.length !== 1 ? "s" : ""}
            </span>
          </div>
        )}
      </div>

      <p className='text-xs text-muted-foreground'>
        PNG, JPG or WebP, up to 10MB each.
      </p>

      {/* Image viewer dialog/drawer */}
      <ImageViewerDialog
        images={allImageUrls}
        initialIndex={viewerIndex}
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        alt={variantName}
      />
    </div>
  );
};
