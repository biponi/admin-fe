// The optional size chart image. Drawn as a measuring sheet, never as a photo
// slot, so it isn't mistaken for the thumbnail or gallery. Presentational: the
// page owns state and handlers.
import React from "react";
import { Check, Trash2, Upload, X } from "lucide-react";
import { Input } from "../../../../components/ui/input";

interface SizeGuidePanelProps {
  src?: string;
  inputRef: React.Ref<HTMLInputElement>;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPick: () => void;
  onRemove: () => void;
  onOpenImages: () => void;
}

const SAMPLE_SIZES = ["S", "M", "L", "XL"];
const SAMPLE_ROWS = [
  { label: "Chest", values: [38, 40, 42, 44] },
  { label: "Length", values: [27, 28, 29, 30] },
  { label: "Sleeve", values: [8, 8.5, 9, 9.5] },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** Tape-measure edge: a long tick every fifth mark */
const TapeEdge = () => (
  <div
    aria-hidden
    className='relative h-5 border-b border-amber-300 bg-amber-100 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-500'>
    <div
      className='absolute inset-x-0 top-0 h-2'
      style={{
        backgroundImage:
          "repeating-linear-gradient(to right, currentColor 0 1px, transparent 1px 10px)",
      }}
    />
    <div
      className='absolute inset-x-0 top-0 h-3.5'
      style={{
        backgroundImage:
          "repeating-linear-gradient(to right, currentColor 0 1px, transparent 1px 50px)",
      }}
    />
  </div>
);

export const SizeGuidePanel: React.FC<SizeGuidePanelProps> = ({
  src,
  inputRef,
  onFileChange,
  onPick,
  onRemove,
  onOpenImages,
}) => (
  <section className='grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]'>
    <Input
      id='picture-size-guide'
      type='file'
      className='hidden'
      ref={inputRef}
      name='sizeGuideImage'
      accept='.png, .jpg, .jpeg'
      onChange={onFileChange}
    />

    <div className='space-y-4'>
      <div>
        <h3 className='text-base font-semibold text-foreground'>
          Size guide{" "}
          <span className='text-sm font-normal text-muted-foreground'>
            (optional)
          </span>
        </h3>
        <p className='text-sm text-muted-foreground'>
          One chart that helps customers pick the right size on the product
          page.
        </p>
      </div>

      <div className='overflow-hidden rounded-md border border-amber-300 bg-background dark:border-amber-800'>
        <TapeEdge />
        {src ? (
          <div className='flex max-h-[32rem] min-h-[16rem] items-center justify-center bg-muted/40 p-4'>
            <img
              alt='Size guide chart'
              className='max-h-[30rem] w-full object-contain'
              src={src}
            />
          </div>
        ) : (
          <div className='space-y-5 p-5 md:p-8'>
            <div aria-hidden className='mx-auto max-w-md opacity-60'>
              <p className='mb-2 text-xs text-muted-foreground'>
                Example chart, in inches
              </p>
              <table className='w-full border-collapse text-center text-sm tabular-nums text-muted-foreground'>
                <thead>
                  <tr>
                    <th className='border border-border p-2' />
                    {SAMPLE_SIZES.map((size) => (
                      <th
                        key={size}
                        className='border border-border bg-muted p-2 font-medium'>
                        {size}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE_ROWS.map((row) => (
                    <tr key={row.label}>
                      <th className='border border-border bg-muted p-2 text-left font-medium'>
                        {row.label}
                      </th>
                      {row.values.map((value, index) => (
                        <td key={index} className='border border-border p-2'>
                          {value}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className='flex flex-col items-center gap-2'>
              <button
                type='button'
                onClick={onPick}
                className={`inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-700 ${focusRing}`}>
                <Upload className='h-4 w-4' />
                Upload size chart
              </button>
              <p className='text-xs text-muted-foreground'>PNG or JPG</p>
            </div>
          </div>
        )}
      </div>

      {src && (
        <div className='flex flex-wrap items-center gap-2'>
          <button
            type='button'
            onClick={onPick}
            className={`inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted ${focusRing}`}>
            <Upload className='h-4 w-4' />
            Replace chart
          </button>
          <button
            type='button'
            onClick={onRemove}
            className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 ${focusRing}`}>
            <Trash2 className='h-4 w-4' />
            Remove chart
          </button>
          <span className='text-xs text-muted-foreground'>
            Changes apply when you save the product.
          </span>
        </div>
      )}
    </div>

    <aside className='space-y-5 text-sm lg:border-l lg:border-border lg:pl-8'>
      <div className='space-y-2'>
        <h4 className='font-medium text-foreground'>Use this for</h4>
        <ul className='space-y-1.5 text-muted-foreground'>
          {[
            "A table of sizes and measurements",
            "A how-to-measure diagram",
            "Another info chart, such as an age guide",
          ].map((item) => (
            <li key={item} className='flex gap-2'>
              <Check className='mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400' />
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className='space-y-2'>
        <h4 className='font-medium text-foreground'>Not for</h4>
        <p className='flex gap-2 text-muted-foreground'>
          <X className='mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400' />
          Photos of the product. Add those as the thumbnail or in the gallery.
        </p>
        <button
          type='button'
          onClick={onOpenImages}
          className={`rounded pl-6 font-medium text-indigo-600 underline-offset-4 hover:underline dark:text-indigo-400 ${focusRing}`}>
          Open Images
        </button>
      </div>
    </aside>
  </section>
);
