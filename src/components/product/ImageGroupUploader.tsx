import React, { useRef, useState } from "react";
import { Input } from "../ui/input";
import { Expand, GripVertical, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { ImageViewerDialog } from "./ImageViewerDialog";

interface ImageGroupUploaderProps {
  groupId: string;
  groupName: string;
  images: (File | string)[];
  maxImages?: number;
  onImagesChange: (groupId: string, images: (File | string)[]) => void;
  onReorder?: (groupId: string, fromIndex: number, toIndex: number) => void;
  disabled?: boolean;
}

export const ImageGroupUploader: React.FC<ImageGroupUploaderProps> = ({
  groupId,
  groupName,
  images,
  maxImages = 10,
  onImagesChange,
  onReorder,
  disabled = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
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
  }, [images, groupId]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    if (images.length + files.length > maxImages) {
      toast.error(`Maximum ${maxImages} images allowed per group`);
      return;
    }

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

    const newImages = [...images, ...files];
    onImagesChange(groupId, newImages);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    toast.success(`${files.length} image(s) added successfully`);
  };

  const handleRemoveImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onImagesChange(groupId, newImages);
    toast.success("Image removed");
  };

  const handleUploadButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === toIndex) return;

    const newImages = [...images];
    const [removed] = newImages.splice(draggedIndex, 1);
    newImages.splice(toIndex, 0, removed);

    onImagesChange(groupId, newImages);
    setDraggedIndex(null);
    toast.success("Image order updated");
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

  return (
    <div className='space-y-2'>
      <div className='grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8'>
      <Input
        ref={fileInputRef}
        type='file'
        accept='image/png, image/jpeg, image/jpg, image/webp'
        multiple
        onChange={handleImageUpload}
        disabled={disabled || images.length >= maxImages}
        className='hidden'
      />
        {previewUrls.map((previewUrl, index) => (
          <div
            key={index}
            draggable={!disabled && !!onReorder}
            onDragStart={() => handleDragStart(index)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, index)}
            className={`relative aspect-square overflow-hidden rounded-lg border border-border bg-muted ${
              !disabled && onReorder ? "cursor-move" : ""
            }`}>
            <img
              src={previewUrl}
              alt={`${groupName} ${index + 1}`}
              className='h-full w-full object-cover'
              onDoubleClick={() => handleImageDoubleClick(index)}
              onTouchEnd={() => handleImageTouchEnd(index)}
              title='Double-click to view full size'
            />
            {!disabled && onReorder && (
              <GripVertical className='pointer-events-none absolute left-1 top-1 h-4 w-4 text-white drop-shadow-md' />
            )}
            {getImageType(images[index]) === "new" && (
              <span className='absolute bottom-1 left-1 rounded bg-indigo-600 px-1.5 py-0.5 text-[11px] font-medium leading-none text-white'>
                New
              </span>
            )}
            <button
              type='button'
              onClick={() => handleImageDoubleClick(index)}
              aria-label={`View ${groupName} photo ${index + 1}`}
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
                aria-label={`Remove ${groupName} photo ${index + 1}`}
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
            className='flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-indigo-950/30 dark:hover:text-indigo-400'>
            <Plus className='h-5 w-5' />
            <span className='text-xs font-medium'>Add photos</span>
          </button>
        )}
      </div>

      <p className='text-xs text-muted-foreground'>
        {images.length} of {maxImages} photos. PNG, JPG or WebP, up to 10MB each.
        {onReorder && !disabled && " Drag to reorder."}
      </p>

      {/* Image viewer dialog/drawer */}
      <ImageViewerDialog
        images={allImageUrls}
        initialIndex={viewerIndex}
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        alt={groupName}
      />
    </div>
  );
};
