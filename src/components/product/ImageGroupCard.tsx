import React, { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { ImageGroupUploader } from "./ImageGroupUploader";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Pencil,
  Trash2,
  Palette,
  Ruler,
  Shirt,
  Scan,
  Sparkles,
  Tag,
} from "lucide-react";
import { IImageGroup, IVariation } from "@/pages/product/interface";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { validateImageGroup } from "@/utils/functions";
import { swatchBackground } from "@/utils/colorLibrary";
import { useColor } from "@/store/colorLibraryStore";
import { ColorNameInput } from "./color/ColorNameInput";

interface ImageGroupCardProps {
  group: IImageGroup;
  variations: IVariation[];
  onUpdate: (group: IImageGroup) => void;
  onDelete: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  disabled?: boolean;
  forceEditMode?: boolean;
  onEditModeEnd?: () => void;
}

const ATTRIBUTE_ICONS: Record<string, React.ReactNode> = {
  color: <Palette className='h-4 w-4' />,
  size: <Ruler className='h-4 w-4' />,
  material: <Shirt className='h-4 w-4' />,
  pattern: <Scan className='h-4 w-4' />,
  fit: <Sparkles className='h-4 w-4' />,
  style: <Sparkles className='h-4 w-4' />,
};

function getAttrIcon(attribute: string) {
  return (
    ATTRIBUTE_ICONS[attribute.toLowerCase()] ?? <Tag className='h-4 w-4' />
  );
}

// Older versions of this form saved this gray for every name they didn't know
const AUTO_GRAY = "#6b7280";
const savedHex = (group: IImageGroup) =>
  group.colorHex?.toLowerCase() === AUTO_GRAY ? undefined : group.colorHex;

const iconButton =
  "flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

export const ImageGroupCard: React.FC<ImageGroupCardProps> = ({
  group,
  variations,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp = false,
  canMoveDown = false,
  disabled = false,
  forceEditMode = false,
  onEditModeEnd,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedLabel, setEditedLabel] = useState(group.displayLabel);
  const [editedAttribute, setEditedAttribute] = useState(group.attribute);
  const [editedValue, setEditedValue] = useState(group.value);

  // Sync state when group prop changes (e.g., when a new group is added externally)
  useEffect(() => {
    setEditedLabel(group.displayLabel);
    setEditedAttribute(group.attribute);
    setEditedValue(group.value);
  }, [group.id, group.displayLabel, group.attribute, group.value]);

  // Auto-open edit mode when forceEditMode is true (for newly created groups)
  useEffect(() => {
    if (forceEditMode) {
      setIsEditing(true);
    }
  }, [forceEditMode]);

  // Use edited attribute when in edit mode, otherwise use group attribute
  const currentAttribute = isEditing ? editedAttribute : group.attribute;
  const isColorAttr = currentAttribute === "color";
  const groupVariants = variations.filter((v) =>
    group.variantIds.includes(v.id),
  );
  // The color library decides; a color saved on the group is the fallback
  const { swatch } = useColor(isEditing ? editedValue : group.value);
  const currentColor = isColorAttr
    ? swatch?.hexes[0] || (isEditing ? undefined : savedHex(group))
    : undefined;

  // Check if the group is incomplete (missing required fields or has placeholder values)
  const isGroupIncomplete = !validateImageGroup(group);

  const handleSaveEdit = () => {
    if (!editedLabel.trim()) {
      toast.error("Display label cannot be empty");
      return;
    }

    if (!editedAttribute.trim()) {
      toast.error("Attribute cannot be empty");
      return;
    }

    if (!editedValue.trim()) {
      toast.error("Value cannot be empty");
      return;
    }

    // Update the group with all edited fields
    onUpdate({
      ...group,
      attribute: editedAttribute.trim(),
      value: editedValue.trim(),
      displayLabel: editedLabel.trim(),
      // An old color code no longer fits once the value changes
      colorHex:
        editedAttribute.trim() === "color" && editedValue.trim() === group.value
          ? savedHex(group)
          : undefined,
    });
    setIsEditing(false);

    // Call onEditModeEnd if this was a forced edit
    if (forceEditMode && onEditModeEnd) {
      onEditModeEnd();
    }

    toast.success("Group updated successfully. You can now add images.");
  };

  const handleCancelEdit = () => {
    setEditedLabel(group.displayLabel);
    setEditedAttribute(group.attribute);
    setEditedValue(group.value);
    setIsEditing(false);
  };

  const handleImagesChange = (_groupId: string, images: (File | string)[]) => {
    // Ensure required fields exist and are not placeholder values
    if (!validateImageGroup(group)) {
      toast.error("Cannot update images: Group is missing required attribute or value. Please edit the group first.");
      return;
    }

    // Check if the value is still a placeholder
    const isPlaceholderValue = group.value?.startsWith("New ") && group.value === `New ${group.attribute}`;
    if (isPlaceholderValue) {
      toast.error(`Please edit the group and set a proper value for "${group.attribute}" before adding images. Current value "${group.value}" is a placeholder.`);
      // Auto-open edit mode to guide user
      setIsEditing(true);
      return;
    }

    // Additional validation: ensure attribute is not a placeholder
    if (!group.attribute || group.attribute.trim() === "") {
      toast.error("Group attribute is empty. Please edit the group and set a valid attribute.");
      setIsEditing(true);
      return;
    }

    onUpdate({ ...group, images });
  };

  // Build a readable variant label from any attribute fields
  const variantLabel = (v: IVariation) => {
    const parts: string[] = [];
    if (v.color) parts.push(v.color);
    if (v.size) parts.push(v.size);
    if (v.material) parts.push((v as any).material);
    if (v.pattern) parts.push((v as any).pattern);
    return parts.length ? parts.join(" / ") : v.id;
  };

  const fieldId = `image-group-${group.id}`;
  const handleEditKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSaveEdit();
    if (e.key === "Escape") handleCancelEdit();
  };

  return (
    <article
      aria-label={`Image group ${group.displayLabel}`}
      className={cn(
        "overflow-hidden rounded-xl border bg-background",
        isGroupIncomplete
          ? "border-amber-400 dark:border-amber-600"
          : "border-border",
      )}>
      {/* ── Header: what the group is ── */}
      <div className='flex items-center gap-3 p-3 md:px-4'>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border",
            !currentColor && "bg-muted text-muted-foreground",
          )}
          style={
            currentColor
              ? { background: swatch ? swatchBackground(swatch) : currentColor }
              : undefined
          }
          title={currentColor || group.attribute}>
          {!currentColor && getAttrIcon(currentAttribute)}
        </div>

        <div className='min-w-0 flex-1'>
          <div className='flex items-center gap-2'>
            <h4 className='truncate text-sm font-semibold capitalize text-foreground'>
              {group.displayLabel}
            </h4>
            {isGroupIncomplete && (
              <span className='shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'>
                Incomplete
              </span>
            )}
          </div>
          <div className='mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted-foreground'>
            <span className='capitalize'>
              {group.attribute || "No attribute"}: {group.value || "not set"}
            </span>
            <span>
              {groupVariants.length} variant
              {groupVariants.length !== 1 ? "s" : ""}
            </span>
            <span>
              {group.images.length} photo{group.images.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        <div className='flex shrink-0 items-center'>
          {!disabled && !isEditing && (
            <>
              <button
                type='button'
                onClick={onMoveUp}
                disabled={!canMoveUp}
                aria-label='Move group up'
                title='Move up'
                className={cn(iconButton, "mobile:hidden")}>
                <ArrowUp className='h-4 w-4' />
              </button>
              <button
                type='button'
                onClick={onMoveDown}
                disabled={!canMoveDown}
                aria-label='Move group down'
                title='Move down'
                className={cn(iconButton, "mobile:hidden")}>
                <ArrowDown className='h-4 w-4' />
              </button>
              <button
                type='button'
                onClick={() => setIsEditing(true)}
                aria-label='Edit group'
                title='Edit group'
                className={iconButton}>
                <Pencil className='h-4 w-4' />
              </button>
              <button
                type='button'
                onClick={onDelete}
                aria-label='Delete group'
                title='Delete group'
                className={cn(
                  iconButton,
                  "hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400",
                )}>
                <Trash2 className='h-4 w-4' />
              </button>
            </>
          )}
          <button
            type='button'
            onClick={() => setIsExpanded((p) => !p)}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? "Collapse group" : "Expand group"}
            title={isExpanded ? "Collapse" : "Expand"}
            className={iconButton}>
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform motion-reduce:transition-none",
                isExpanded && "rotate-180",
              )}
            />
          </button>
        </div>
      </div>

      {/* ── Edit form ── */}
      {isEditing && (
        <div className='space-y-4 border-t border-border bg-muted/40 p-4'>
          <div className='grid gap-4 sm:grid-cols-3'>
            <div className='space-y-1.5'>
              <Label htmlFor={`${fieldId}-attribute`} className='text-sm'>
                Attribute
              </Label>
              <Input
                id={`${fieldId}-attribute`}
                value={editedAttribute}
                onChange={(e) => setEditedAttribute(e.target.value)}
                placeholder='color, size, material'
                className='h-9 text-sm'
                disabled={disabled}
                onKeyDown={handleEditKeys}
              />
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor={`${fieldId}-value`} className='text-sm'>
                Value
              </Label>
              {editedAttribute === "color" ? (
                <ColorNameInput
                  id={`${fieldId}-value`}
                  aria-label='Color name'
                  value={editedValue}
                  onValueChange={setEditedValue}
                  placeholder='Red'
                  className='h-9 text-sm'
                  disabled={disabled}
                  onKeyDown={handleEditKeys}
                />
              ) : (
                <Input
                  id={`${fieldId}-value`}
                  value={editedValue}
                  onChange={(e) => setEditedValue(e.target.value)}
                  placeholder='Large, Cotton'
                  className='h-9 text-sm'
                  disabled={disabled}
                  onKeyDown={handleEditKeys}
                />
              )}
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor={`${fieldId}-label`} className='text-sm'>
                Display label
              </Label>
              <Input
                id={`${fieldId}-label`}
                value={editedLabel}
                onChange={(e) => setEditedLabel(e.target.value)}
                placeholder='Cherry red'
                className='h-9 text-sm'
                disabled={disabled}
                onKeyDown={handleEditKeys}
              />
            </div>
          </div>
          <div className='flex gap-2'>
            <Button
              type='button'
              size='sm'
              onClick={handleSaveEdit}
              className='bg-indigo-600 text-white hover:bg-indigo-700'>
              Save group
            </Button>
            <Button
              type='button'
              size='sm'
              variant='ghost'
              onClick={handleCancelEdit}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* ── Photos and the variants that use them ── */}
      {isExpanded && (
        <div className='space-y-4 border-t border-border p-4'>
          {isGroupIncomplete ? (
            <p className='text-sm text-amber-800 dark:text-amber-300'>
              {isEditing
                ? "Fill in the attribute and value, then save the group to add photos."
                : "Edit this group and set its attribute and value to add photos."}
            </p>
          ) : (
            <ImageGroupUploader
              groupId={group.id}
              groupName={group.displayLabel}
              images={group.images}
              maxImages={10}
              onImagesChange={handleImagesChange}
              disabled={disabled}
            />
          )}

          {groupVariants.length > 0 ? (
            <div className='flex flex-wrap items-center gap-1.5'>
              <span className='mr-1 text-xs text-muted-foreground'>
                Used by
              </span>
              {groupVariants.map((v) => (
                <span
                  key={v.id}
                  className='rounded-md bg-muted px-2 py-1 text-xs text-foreground'>
                  {variantLabel(v)}
                </span>
              ))}
            </div>
          ) : (
            !disabled && (
              <p className='text-xs text-muted-foreground'>
                No variants are linked to this group yet.
              </p>
            )
          )}
          {/* TODO: Implement variantOverrides UI — per-variant image overrides
              stored in group.variantOverrides: { variantId, images }[] */}
        </div>
      )}
    </article>
  );
};
