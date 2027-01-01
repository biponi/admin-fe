import React, { useEffect, useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useRoleCheck from "@/pages/auth/hooks/useRoleCheck";
import { useColor, useColorLibraryStore } from "@/store/colorLibraryStore";
import { cn } from "@/lib/utils";
import { COLOR_FAMILIES, ColorKind, HEX_PATTERN, MAX_HEXES } from "@/utils/colorLibrary";
import { ColorDot } from "./ColorDot";

const KINDS: { value: ColorKind; label: string }[] = [
  { value: "solid", label: "Plain" },
  { value: "metallic", label: "Shiny" },
  { value: "print", label: "Print" },
];

const NEW_HEX = "#cccccc";

const EditorForm: React.FC<{ name: string; onClose: () => void }> = ({ name, onClose }) => {
  const { swatch, isLoading, hasFailed } = useColor(name);
  const lookUp = useColorLibraryStore((state) => state.lookUp);
  const save = useColorLibraryStore((state) => state.save);

  const [label, setLabel] = useState("");
  const [family, setFamily] = useState("");
  const [kind, setKind] = useState<ColorKind>("solid");
  const [hexes, setHexes] = useState<string[]>([NEW_HEX]);
  const [saving, setSaving] = useState(false);
  const touched = useRef(false);

  useEffect(() => {
    lookUp(name);
  }, [name, lookUp]);

  // Start from the known color, but never replace what is being edited when
  // the AI answers late
  useEffect(() => {
    if (!swatch || touched.current) return;
    setLabel(swatch.label);
    setFamily(swatch.family);
    setKind(swatch.kind);
    setHexes(swatch.hexes);
  }, [swatch]);

  const edit = (change: () => void) => {
    touched.current = true;
    change();
  };
  const setHex = (index: number, hex: string) =>
    edit(() => setHexes((all) => all.map((h, i) => (i === index ? hex : h))));

  const usedHexes = kind === "print" ? hexes : hexes.slice(0, 1);
  const validHexes = usedHexes.every((hex) => HEX_PATTERN.test(hex));
  const canSave = validHexes && !!family && !saving;

  const handleSave = async () => {
    setSaving(true);
    const error = await save({
      name,
      label: label.trim(),
      family,
      kind,
      hexes: usedHexes.map((hex) => hex.toLowerCase()),
    });
    setSaving(false);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success(`Color for "${name.trim()}" saved`);
    onClose();
  };

  return (
    <div className='space-y-3'>
      <div className='flex items-center gap-3'>
        <ColorDot
          swatch={validHexes ? { kind, hexes: usedHexes } : undefined}
          loading={isLoading}
          className='h-10 w-10'
        />
        <div className='min-w-0'>
          <p className='truncate text-sm font-semibold'>{name.trim()}</p>
          <p className='text-xs text-muted-foreground'>
            {isLoading
              ? "Finding this color…"
              : hasFailed
                ? "No color found. Please choose one."
                : "Changes every product with this color name"}
          </p>
        </div>
      </div>

      <div className='space-y-1.5'>
        <Label className='text-xs'>Name shoppers see</Label>
        <Input
          aria-label='Name shoppers see'
          value={label}
          maxLength={60}
          placeholder='e.g. Wine Red'
          onChange={(e) => edit(() => setLabel(e.target.value))}
          className='h-8 text-sm'
        />
      </div>

      <div className='space-y-1.5'>
        <Label className='text-xs'>Filter group</Label>
        <Select value={family} onValueChange={(value) => edit(() => setFamily(value))}>
          <SelectTrigger aria-label='Filter group' className='h-8 text-sm'>
            <SelectValue placeholder='Choose a group' />
          </SelectTrigger>
          <SelectContent>
            {COLOR_FAMILIES.map((option) => (
              <SelectItem key={option.key} value={option.key}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className='space-y-1.5'>
        <Label className='text-xs'>Look</Label>
        <div role='group' aria-label='Look' className='grid grid-cols-3 gap-1 rounded-md bg-muted p-1'>
          {KINDS.map((option) => (
            <button
              key={option.value}
              type='button'
              aria-pressed={kind === option.value}
              onClick={() =>
                edit(() => {
                  setKind(option.value);
                  if (option.value === "print" && hexes.length < 2) {
                    setHexes([...hexes, NEW_HEX]);
                  }
                })
              }
              className={cn(
                "h-7 rounded text-xs font-medium text-muted-foreground transition-colors",
                kind === option.value && "bg-background text-foreground shadow-sm",
              )}>
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className='space-y-1.5'>
        <Label className='text-xs'>{kind === "print" ? "Colors" : "Color"}</Label>
        {usedHexes.map((hex, index) => (
          <div key={index} className='flex items-center gap-2'>
            <input
              type='color'
              aria-label={`Pick color ${index + 1}`}
              value={HEX_PATTERN.test(hex) ? hex : NEW_HEX}
              onChange={(e) => setHex(index, e.target.value)}
              className='h-8 w-10 cursor-pointer rounded border border-border bg-background p-0.5'
            />
            <Input
              aria-label={`Color code ${index + 1}`}
              aria-invalid={!HEX_PATTERN.test(hex)}
              value={hex}
              onChange={(e) => setHex(index, e.target.value.trim())}
              placeholder='#6b1426'
              className={cn(
                "h-8 flex-1 font-mono text-xs",
                !HEX_PATTERN.test(hex) && "border-red-500",
              )}
            />
            {usedHexes.length > 1 && (
              <Button
                type='button'
                variant='ghost'
                size='icon'
                aria-label={`Remove color ${index + 1}`}
                className='h-8 w-8'
                onClick={() => edit(() => setHexes(hexes.filter((_, i) => i !== index)))}>
                <X className='h-3.5 w-3.5' />
              </Button>
            )}
          </div>
        ))}
        {kind === "print" && hexes.length < MAX_HEXES && (
          <Button
            type='button'
            variant='outline'
            size='sm'
            className='h-7 gap-1 text-xs'
            onClick={() => edit(() => setHexes([...hexes, NEW_HEX]))}>
            <Plus className='h-3 w-3' />
            Add a color
          </Button>
        )}
      </div>

      <div className='sticky -bottom-4 -mx-4 -mb-4 flex justify-end gap-2 border-t bg-popover px-4 py-2'>
        <Button type='button' variant='ghost' size='sm' onClick={onClose}>
          Cancel
        </Button>
        <Button type='button' size='sm' disabled={!canSave} onClick={handleSave}>
          {saving ? "Saving…" : "Save color"}
        </Button>
      </div>
    </div>
  );
};

interface ColorEditorProps {
  name: string;
  /** A single button that opens the editor */
  children: React.ReactElement;
}

/** Popover to correct the color of a name, for staff who may edit products */
export const ColorEditor: React.FC<ColorEditorProps> = ({ name, children }) => {
  const [open, setOpen] = useState(false);
  const { hasSomePermissionsForPage } = useRoleCheck();

  if (!hasSomePermissionsForPage("product", ["edit", "create"])) {
    return React.cloneElement(children, { disabled: true });
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align='start' collisionPadding={12} className='max-h-[var(--radix-popover-content-available-height)] overflow-y-auto'>
        <EditorForm name={name} onClose={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  );
};
