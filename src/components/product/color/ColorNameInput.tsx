import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import useDebounce from "@/customHook/useDebounce";
import { useColor, useColorLibraryStore } from "@/store/colorLibraryStore";
import { cn } from "@/lib/utils";
import { colorKey, suggestColors } from "@/utils/colorLibrary";
import { ColorDot } from "./ColorDot";
import { ColorEditor } from "./ColorEditor";

interface ColorNameInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  value: string;
  onValueChange: (value: string) => void;
  wrapperClassName?: string;
}

const linkClass =
  "font-medium text-foreground underline underline-offset-2 disabled:hidden";

/** Color name field: shows the color, suggests saved names, offers a fix */
export const ColorNameInput: React.FC<ColorNameInputProps> = ({
  value,
  onValueChange,
  className,
  wrapperClassName,
  onKeyDown,
  onBlur,
  disabled,
  ...props
}) => {
  const listId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // Only names typed here are looked up. Opening an old product never asks
  // the AI by itself.
  const [touched, setTouched] = useState(false);

  const available = useColorLibraryStore((state) => state.available);
  const saved = useColorLibraryStore((state) => state.saved);
  const load = useColorLibraryStore((state) => state.load);
  const lookUp = useColorLibraryStore((state) => state.lookUp);
  const { swatch, isSaved, isLoading, hasFailed } = useColor(value);

  const key = colorKey(value);
  const settledKey = useDebounce(key, 700);

  useEffect(() => {
    load();
  }, [load]);

  const suggestions = useMemo(
    () => (open ? suggestColors(value, saved) : []),
    [open, value, saved],
  );
  // The only match is what's already typed: nothing to suggest
  const showList =
    open && suggestions.length > 0 && !suggestions.every((s) => s.label === value);

  useEffect(() => {
    if (!touched || settledKey !== key || key.length < 3) return;
    // Probably still typing a saved name
    if (Object.keys(saved).some((name) => name.startsWith(key))) return;
    lookUp(key);
  }, [touched, settledKey, key, saved, lookUp]);

  const pick = (label: string) => {
    onValueChange(label);
    setOpen(false);
    setActive(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (showList) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        setActive((active + step + suggestions.length) % suggestions.length);
        return;
      }
      if (e.key === "Enter" && suggestions[active]) {
        e.preventDefault();
        pick(suggestions[active].label);
        return;
      }
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        return;
      }
    }
    if (e.key === "Enter") setOpen(false);
    onKeyDown?.(e);
  };

  // A clean name set by staff may differ on purpose
  const otherSpelling =
    swatch &&
    swatch.status === "ready" &&
    swatch.source !== "manual" &&
    colorKey(swatch.label) !== key
      ? swatch.label
      : null;

  // Quiet while a new name is still being typed
  const showStatus = !!key && (!!swatch || isLoading || hasFailed || !touched);

  return (
    <div className={cn("min-w-0", wrapperClassName)}>
      <Popover open={showList} onOpenChange={setOpen}>
        <PopoverAnchor asChild>
          <div ref={wrapperRef} className='relative'>
            {available && (
              <ColorDot
                swatch={swatch}
                loading={isLoading}
                className='pointer-events-none absolute left-2 top-1/2 -translate-y-1/2'
              />
            )}
            <Input
              {...props}
              type='text'
              role='combobox'
              aria-autocomplete='list'
              aria-expanded={showList}
              aria-controls={showList ? listId : undefined}
              aria-activedescendant={
                showList && active >= 0 ? `${listId}-${active}` : undefined
              }
              autoComplete='off'
              disabled={disabled}
              value={value}
              onChange={(e) => {
                setTouched(true);
                setOpen(true);
                setActive(-1);
                onValueChange(e.target.value);
              }}
              onKeyDown={handleKeyDown}
              onBlur={(e) => {
                setOpen(false);
                if (touched && key.length >= 3) lookUp(key);
                onBlur?.(e);
              }}
              className={cn(className, available && "pl-8")}
            />
          </div>
        </PopoverAnchor>
        <PopoverContent
          align='start'
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (wrapperRef.current?.contains(e.target as Node)) e.preventDefault();
          }}
          className='w-56 p-1'>
          <ul id={listId} role='listbox' aria-label='Saved colors'>
            {suggestions.map((suggestion, index) => (
              <li
                key={suggestion.key}
                id={`${listId}-${index}`}
                role='option'
                aria-selected={index === active}
                // Keeps the focus in the field
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => pick(suggestion.label)}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm",
                  index === active && "bg-accent",
                )}>
                <ColorDot swatch={suggestion} />
                <span className='truncate'>{suggestion.label}</span>
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>

      {available && (
        <p aria-live='polite' className='mt-1 min-h-[15px] text-[11px] leading-snug text-muted-foreground'>
          {!showStatus ? null : isLoading ? (
            "Finding this color… "
          ) : !swatch ? (
            "No color yet. "
          ) : swatch.status === "review" ? (
            <span className='text-amber-700 dark:text-amber-400'>
              Unclear name, hidden from shoppers.{" "}
            </span>
          ) : otherSpelling && !disabled ? (
            <>
              Did you mean{" "}
              <button type='button' className={linkClass} onClick={() => pick(otherSpelling)}>
                {otherSpelling}
              </button>
              ?{" "}
            </>
          ) : !isSaved ? (
            "New color. "
          ) : null}
          {/* Always the same element: opening it can start a lookup, and the
              message changing must not close it */}
          {showStatus && (
            <ColorEditor name={value}>
              <button type='button' className={linkClass}>
                {swatch?.status === "ready" ? "Change color" : "Set color"}
              </button>
            </ColorEditor>
          )}
        </p>
      )}
    </div>
  );
};
