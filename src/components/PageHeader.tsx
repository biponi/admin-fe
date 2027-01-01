import { ReactNode } from "react";
import { cn } from "../lib/utils";
import bgPattern from "../assets/patterns/swirls.png";

/**
 * Page header — icon chip + title + subtitle on the left, count + action
 * buttons on the right. Used on desktop inline; mobile pages use
 * `MobilePageHeader`.
 *
 * Look: a clean white card with a flat swirl pattern as its background, a slim
 * solid accent bar on the left edge and a ringed icon chip. No gradients.
 *
 * The pattern image is expected at `PATTERN_URL` (served from /public). Swap
 * the path, or replace it with an imported asset, if you keep it elsewhere.
 */
export interface PageHeaderProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  /** Right-side meta, e.g. total record count ("142 total") */
  count?: ReactNode;
  /** Action buttons (create, export, refresh…). Must be wired by the page. */
  actions?: ReactNode;
  className?: string;
  /** Stack the title block above the actions on small screens (until lg). */
  stackOnMobile?: boolean;
}

/** Swirl pattern image, e.g. public/patterns/swirl.png */
const PATTERN_URL = bgPattern;
/** Size the pattern repeats at, in px. Raise for bigger swirls. */
const PATTERN_SIZE = 340;

/**
 * Kept so existing imports keep compiling. The header no longer draws these
 * tiles or emoji; the swirl image replaces them.
 */
export type PatternKind =
  | "dots"
  | "stripes"
  | "plus"
  | "grid"
  | "waves"
  | "diagonal"
  | "zigzag";
export type Scatter = readonly [string, string, string];

const patternStyle = {
  backgroundImage: `url("${PATTERN_URL}")`,
  backgroundSize: `${PATTERN_SIZE}px ${PATTERN_SIZE}px`,
  backgroundRepeat: "repeat",
  backgroundPosition: "center",
} as const;

/**
 * Soft blur + white fade laid over the swirl pattern so the icon chip and
 * title stay readable. Anchored left, masked so the blur fades out toward the
 * middle instead of ending on a hard edge. `pointer-events-none` keeps the
 * action buttons clickable; the parent's `overflow-hidden` clips the corners.
 */
function PatternVeil({ className }: { className?: string }) {
  const fade = "linear-gradient(to right, black 55%, transparent 100%)";
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-y-0 left-0 z-0",
        "backdrop-blur-[3px]",
        "bg-gradient-to-r from-white via-white/85 to-transparent",
        "dark:from-background dark:via-background dark:to-background",
        className,
      )}
      style={{
        WebkitMaskImage: fade,
        maskImage: fade,
      }}
    />
  );
}

/** Slim solid accent bar on the left edge. */
function AccentBar() {
  return (
    <span
      aria-hidden
      className='pointer-events-none absolute left-0 top-1/2 z-[1] h-8 w-[3px] -translate-y-1/2 rounded-r-full bg-primary'
    />
  );
}

export function PageHeader({
  icon,
  title,
  subtitle,
  count,
  actions,
  className,
  stackOnMobile,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl bg-white text-black w-full",
        "dark:bg-background dark:text-foreground",
        "border border-slate-200/70 dark:border-border shadow-sm",
        "px-5 py-4 sm:px-7 sm:py-5",
        className,
      )}>
      <span
        aria-hidden
        className='pointer-events-none absolute inset-0 z-0 dark:opacity-[0.07]'
        style={patternStyle}
      />
      <AccentBar />
      <PatternVeil className='w-[60%] dark:w-full' />
      <div
        className={cn(
          "relative z-10 flex items-center justify-between gap-4",
          stackOnMobile &&
            "flex-col items-start gap-3 lg:flex-row lg:items-center lg:justify-between",
        )}>
        <div className='flex items-center gap-3.5 min-w-0'>
          <div className='flex items-center justify-center h-11 w-11 shrink-0 rounded-xl bg-primary text-primary-foreground shadow-sm ring-4 ring-primary/10'>
            {icon}
          </div>
          <div className='min-w-0'>
            <h1 className='text-[19px] font-semibold text-foreground tracking-tight leading-tight truncate'>
              {title}
            </h1>
            {subtitle && (
              <p className='text-[13px] text-muted-foreground mt-1 truncate'>
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {(count || actions) && (
          <div
            className={cn(
              "flex items-center gap-3 shrink-0",
              stackOnMobile && "w-full flex-wrap gap-2 sm:gap-3 lg:w-auto",
            )}>
            {count}
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}

interface MobilePageHeaderProps extends PageHeaderProps {
  /** Accepted for backwards compatibility; the swirl image is used instead. */
  pattern?: PatternKind;
  scatter?: Scatter;
}

/** Compact mobile variant of PageHeader (icon chip + title + subtitle + count). */
export function MobilePageHeader({
  icon,
  title,
  subtitle,
  count,
  actions,
  className,
}: MobilePageHeaderProps) {
  return (
    <div
      className={cn(
        "mobile:flex hidden relative overflow-hidden rounded-2xl bg-white text-black",
        "dark:bg-background dark:text-foreground",
        "border border-slate-200/70 dark:border-border shadow-sm",
        "px-4 py-3",
        className,
      )}>
      <span
        aria-hidden
        className='pointer-events-none absolute inset-0 z-0 dark:opacity-[0.07]'
        style={{ ...patternStyle, backgroundSize: `${PATTERN_SIZE * 0.75}px` }}
      />
      <AccentBar />
      <PatternVeil className='w-[70%]' />
      <div className='relative z-10 flex items-center justify-between gap-3 w-full'>
        <div className='flex items-center gap-3 min-w-0'>
          <div className='h-10 w-10 shrink-0 rounded-xl bg-white dark:bg-background ring-1 ring-primary/15 flex items-center justify-center'>
            {icon}
          </div>
          <div className='min-w-0'>
            <h3 className='font-semibold text-foreground truncate leading-tight'>
              {title}
            </h3>
            {subtitle && (
              <p className='text-xs text-muted-foreground truncate mt-0.5'>
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {count != null && (
          <div className='shrink-0 rounded-full px-3 py-1 bg-card border text-[13px] font-semibold tabular-nums'>
            {count}
          </div>
        )}
        {actions && (
          <div className='flex items-center gap-1.5 shrink-0'>{actions}</div>
        )}
      </div>
    </div>
  );
}
