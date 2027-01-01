import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { ImageGroupCard } from "./ImageGroupCard";
import {
  ArrowRight,
  ChevronDown,
  ImageIcon,
  Plus,
  Wand2,
} from "lucide-react";
import { IImageGroup, IVariation } from "@/pages/product/interface";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { validateImageGroup } from "@/utils/functions";
import { useColorLibraryStore } from "@/store/colorLibraryStore";

interface ImageGroupManagerProps {
  imageGroups: IImageGroup[];
  variations: IVariation[];
  onImageGroupsChange: (groups: IImageGroup[]) => void;
  disabled?: boolean;
  mode?: "create" | "edit";
  /** Max height of the groups list; it grows with the page when omitted */
  maxHeight?: number;
}

const ATTRIBUTE_OPTIONS = [
  { value: "color", label: "Color" },
  { value: "size", label: "Size" },
  { value: "material", label: "Material" },
  { value: "pattern", label: "Pattern" },
  { value: "fit", label: "Fit" },
  { value: "style", label: "Style" },
];

export const ImageGroupManager: React.FC<ImageGroupManagerProps> = ({
  imageGroups,
  variations,
  onImageGroupsChange,
  disabled = false,
  mode = "create",
  maxHeight,
}) => {
  const [selectedAttribute, setSelectedAttribute] = useState<string>("color");
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [newlyAddedGroupId, setNewlyAddedGroupId] = useState<string | null>(null);

  const loadColors = useColorLibraryStore((state) => state.load);

  useEffect(() => {
    loadColors();
  }, [loadColors]);

  const handleAutoGenerateGroups = () => {
    if (!variations || variations.length === 0) {
      toast.error("No variations available to group");
      return;
    }

    const attrMap: Record<string, { variantIds: string[]; value: string }> = {};

    variations.forEach((variant) => {
      const attrValue = variant[selectedAttribute as keyof IVariation];

      // Skip empty values - don't create "Default" group
      if (!attrValue || String(attrValue).trim() === '') {
        return; // Skip this variation
      }

      const stringValue = String(attrValue);

      if (!attrMap[stringValue]) {
        attrMap[stringValue] = { variantIds: [], value: stringValue };
      }
      attrMap[stringValue].variantIds.push(variant.id);
    });

    // Check if any valid groups were created
    if (Object.keys(attrMap).length === 0) {
      toast.error(
        `No variations found with ${selectedAttribute} values. Please fill in the ${selectedAttribute} field for your variations first.`,
      );
      return;
    }

    const newGroups: IImageGroup[] = Object.entries(attrMap).map(
      ([attrValue, data], index) => ({
        id: `group-${Date.now()}-${index}`,
        attribute: selectedAttribute,
        value: data.value,
        displayLabel: data.value,
        images: [],
        variantIds: data.variantIds,
        sortOrder: index,
      }),
    );

    onImageGroupsChange(newGroups);
    toast.success(
      `Generated ${newGroups.length} ${selectedAttribute} group${
        newGroups.length > 1 ? "s" : ""
      }`,
    );
  };

  const handleAddNewGroup = () => {
    // Create a temporary group with default values
    const groupId = `group-${Date.now()}`;
    const newGroup: IImageGroup = {
      id: groupId,
      attribute: selectedAttribute,
      value: '', // Empty initially - user must set this
      displayLabel: `New ${selectedAttribute} Group`,
      images: [],
      variantIds: [],
      sortOrder: imageGroups.length,
    };

    // Add the group even though it's incomplete - it will be validated before save
    onImageGroupsChange([...imageGroups, newGroup]);
    // Track the newly added group so it auto-opens in edit mode
    setNewlyAddedGroupId(groupId);
    toast.success(`New ${selectedAttribute} group added. Please set the value field before adding images.`, {
      duration: 5000,
    });
  };

  const handleUpdateGroup = (updatedGroup: IImageGroup) => {
    // Validate the updated group before saving
    if (!validateImageGroup(updatedGroup)) {
      toast.error("Cannot save group: Both attribute and value are required");
      return;
    }

    onImageGroupsChange(
      imageGroups.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)),
    );
  };

  const handleDeleteGroup = (groupId: string) => {
    onImageGroupsChange(imageGroups.filter((g) => g.id !== groupId));
    toast.success("Group deleted");
  };

  const handleMoveGroup = (groupId: string, direction: "up" | "down") => {
    const index = imageGroups.findIndex((g) => g.id === groupId);
    if (index === -1) return;

    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= imageGroups.length) return;

    const newGroups = [...imageGroups];
    const [removed] = newGroups.splice(index, 1);
    newGroups.splice(newIndex, 0, removed);

    onImageGroupsChange(newGroups.map((g, idx) => ({ ...g, sortOrder: idx })));
  };

  const hasGroups = imageGroups.length > 0;

  const incompleteCount = imageGroups.filter(
    (g) => !validateImageGroup(g),
  ).length;
  const hasVariants = variations.length > 0;

  return (
    <section className='space-y-4'>
      {/* ── Header ── */}
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <div className='min-w-0'>
          <h3 className='text-base font-semibold text-foreground'>
            <button
              type='button'
              onClick={() => setIsPanelOpen((p) => !p)}
              className='flex items-center gap-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background'
              aria-expanded={isPanelOpen}>
              Image groups
              {hasGroups && (
                <span className='text-sm font-normal tabular-nums text-muted-foreground'>
                  {imageGroups.length}
                </span>
              )}
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform motion-reduce:transition-none",
                  isPanelOpen && "rotate-180",
                )}
              />
            </button>
          </h3>
          <p className='text-sm text-muted-foreground'>
            Share one set of photos across matching variants, such as every size
            of the same color.
          </p>
          {incompleteCount > 0 && (
            <p className='mt-1 text-sm font-medium text-amber-700 dark:text-amber-400'>
              {incompleteCount} incomplete. Finish or delete{" "}
              {incompleteCount === 1 ? "it" : "them"} before saving.
            </p>
          )}
        </div>
        {!disabled && hasGroups && isPanelOpen && (
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={handleAddNewGroup}
            className='gap-1.5'>
            <Plus className='h-4 w-4' />
            Add group
          </Button>
        )}
      </div>

      {/* ── Empty state: show the idea, then the two ways in ── */}
      {isPanelOpen && !hasGroups && (
        <div className='rounded-xl border border-dashed border-border p-5 md:p-8'>
          <div className='mx-auto flex max-w-lg flex-col items-center gap-5 text-center'>
            <div aria-hidden className='flex items-center gap-3'>
              <div className='flex -space-x-3'>
                {["bg-red-300", "bg-red-400", "bg-red-500"].map((tone) => (
                  <div
                    key={tone}
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-lg border-2 border-background text-white",
                      tone,
                    )}>
                    <ImageIcon className='h-4 w-4' />
                  </div>
                ))}
              </div>
              <ArrowRight className='h-4 w-4 text-muted-foreground' />
              <div className='flex flex-wrap gap-1.5'>
                {["Red / S", "Red / M", "Red / L"].map((label) => (
                  <span
                    key={label}
                    className='rounded-md bg-muted px-2 py-1 text-xs text-foreground'>
                    {label}
                  </span>
                ))}
              </div>
            </div>
            <p className='text-sm text-muted-foreground'>
              Upload the red photos once and every red size uses them.
              {!hasVariants && " Add variants first, then group them here."}
            </p>
            {!disabled && (
              <div className='flex flex-wrap items-center justify-center gap-2'>
                <Select
                  value={selectedAttribute}
                  onValueChange={setSelectedAttribute}>
                  <SelectTrigger
                    className='h-9 w-[150px] text-sm'
                    aria-label='Group by'>
                    <SelectValue placeholder='Attribute' />
                  </SelectTrigger>
                  <SelectContent>
                    {ATTRIBUTE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        By {opt.label.toLowerCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type='button'
                  size='sm'
                  onClick={handleAutoGenerateGroups}
                  className='h-9 gap-1.5 bg-indigo-600 text-white hover:bg-indigo-700'>
                  <Wand2 className='h-4 w-4' />
                  Create from variants
                </Button>
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  onClick={handleAddNewGroup}
                  className='h-9 gap-1.5'>
                  <Plus className='h-4 w-4' />
                  Add one by hand
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Groups ── */}
      {isPanelOpen && hasGroups && (
        <div
          className={cn("space-y-3", maxHeight && "overflow-y-auto pr-1")}
          style={maxHeight ? { maxHeight } : undefined}>
          {imageGroups.map((group, index) => (
            <ImageGroupCard
              key={group.id}
              group={group}
              variations={variations}
              onUpdate={handleUpdateGroup}
              onDelete={() => handleDeleteGroup(group.id)}
              onMoveUp={
                index > 0 ? () => handleMoveGroup(group.id, "up") : undefined
              }
              onMoveDown={
                index < imageGroups.length - 1
                  ? () => handleMoveGroup(group.id, "down")
                  : undefined
              }
              canMoveUp={index > 0}
              canMoveDown={index < imageGroups.length - 1}
              disabled={disabled}
              forceEditMode={group.id === newlyAddedGroupId}
              onEditModeEnd={() => setNewlyAddedGroupId(null)}
            />
          ))}
        </div>
      )}
    </section>
  );
};
