import {
  PlusCircle,
  Save,
  Package,
  XIcon as XCircle,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import {
  Tabs,
  TabsContent,
} from "../../../components/ui/tabs";
import { useEffect, useRef, useState } from "react";
import TiptapEditor from "../../../components/ui/tiptap";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import CustomAlertDialog from "../../../coreComponents/OptionModal";
import AIGenerateButton from "../../../components/aiSeo/AIGenerateButton";
import AIVersionsSheet from "../../../components/aiSeo/AIVersionsSheet";
import { productAiConfig } from "../../../components/aiSeo/aiEntityConfig";
import ProductSeoCard from "./components/ProductSeoCard";
import { slugifyText, validateImageGroup } from "../../../utils/functions";
import {
  AIGenerationVersion,
  AiSeoContent,
  AiSeoSuggestion,
} from "../../../api/aiSeo";

import {
  ICategory,
  IProductCreateData,
  IVariation,
  IVariantImageMapping,
  IImageGroup,
} from "../interface";
import { useNavigate } from "react-router-dom";
import { filterImageGroups } from "../../../utils/functions";
import MultiCategorySelect from "../../../components/customComponent/MultiCategorySelect";
import { ImageGroupManager } from "../../../components/product/ImageGroupManager";
import V2SimpleVariationManager from "../../../components/product/V2SimpleVariationManager";
import V1VariationManager from "../../../components/product/V1VariationManager";
import { ProductSummaryBar } from "./components/ProductSummaryBar";
import { ProductFormTabsList } from "./components/ProductFormTabsList";
import { ProductPhotosPanel } from "./components/ProductPhotosPanel";
import { SizeGuidePanel } from "./components/SizeGuidePanel";
import {
  VariationModePicker,
  VariationSettings,
} from "./components/VariationSettings";
import MetaEntriesEditor from "../../../components/product/MetaEntriesEditor";
import { MobilePage } from "../../../components/mobile";
import { PageHeader } from "../../../components/PageHeader";
import { BRAND_CONFIG } from "../../../config/brand";

// Cap on stored AI generation versions (newest kept)
const MAX_VERSIONS = 5;

const defaultValue = {
  name: "",
  active: true,
  quantity: 0,
  unitPrice: 0,
  manufactureId: "",
  discount: 0,
  discountType: "%",
  description: "",
  thumbnail: null,
  sizeGuideImage: null,
  variation: [],
  sku: "",
  categoryId: "",
  categoryIds: [] as string[],
  images: [],
  commissionType: "none" as "percentage" | "fixed" | "none",
  commissionRate: 0,
  // ── Content & SEO
  slug: "",
  shortDescription: "",
  focusKeyphrase: "",
  seoTitle: "",
  seoDescription: "",
  tags: [] as string[],
  brand: BRAND_CONFIG.shortName,
  meta: [],
};

const defaultVariation = {
  id: 0,
  size: "",
  color: "",
  name: "",
  title: "",
  sku: "",
  quantity: 0,
  unitPrice: 0,
};

interface Props {
  createProduct: (productData: IProductCreateData) => Promise<boolean>;
  categories: ICategory[];
}

const AddProduct: React.FC<Props> = ({ createProduct, categories }) => {
  const [formData, updateFormData] = useState<IProductCreateData>(defaultValue);
  const [hasVariation, setHasVariation] = useState(false);
  const [isSameUnitPrice, setSameunitPrice] = useState(true);
  const [variationTab, setVariationTab] = useState("v1");
  const [variantImages, setVariantImages] = useState<
    Record<string, (File | string)[]>
  >({});
  const [imageGroups, setImageGroups] = useState<IImageGroup[]>([]);
  // ── AI SEO generation state
  const [activeTab, setActiveTab] = useState("basic");
  const [isAISheetOpen, setIsAISheetOpen] = useState(false);
  const [aiVersions, setAiVersions] = useState<AIGenerationVersion[]>([]);
  const [activeVersionIndex, setActiveVersionIndex] = useState(0);
  const [appliedFields, setAppliedFields] = useState<Set<string>>(new Set());
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const navigate = useNavigate();

  const fileRef = useRef(null);
  const fileRef2 = useRef(null);
  const sizeGuideFileRef = useRef(null);
  const dialogBtn = useRef(null);

  // Calculate total quantity from all variations
  const totalQuantity =
    formData?.variation?.reduce(
      (sum, variant) => sum + (variant.quantity || 0),
      0,
    ) ||
    formData?.quantity ||
    0;

  // Get unique colors and sizes
  const uniqueColors = formData?.variation
    ? Array.from(
        new Set(formData.variation.map((v) => v.color).filter(Boolean)),
      )
    : [];
  const uniqueSizes = formData?.variation
    ? Array.from(new Set(formData.variation.map((v) => v.size).filter(Boolean)))
    : [];

  // Handle form field changes
  //@ts-ignore
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "unitPrice" && isSameUnitPrice) {
      onUnitPriceChange(value);
    } else {
      updateFormData({
        ...formData,
        [name]: value,
      });
      if (name === "sku") {
        onSkuChange(value);
      }
    }
  };

  // Handle Tiptap editor description changes
  const handleDescriptionChange = (content: string) => {
    updateFormData({
      ...formData,
      description: content,
    });
  };

  // ── SEO card + AI version handling ──────────────────────────────────

  // Auto-derive the slug from the name while it hasn't been manually edited
  useEffect(() => {
    if (!slugManuallyEdited && formData?.name) {
      const derived = slugifyText(formData.name);
      if (derived !== formData.slug) {
        updateFormData({ ...formData, slug: derived });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData?.name, slugManuallyEdited]);

  const handleSeoChange = (patch: Partial<IProductCreateData>) => {
    if (patch.slug !== undefined && patch.slug !== formData?.slug) {
      setSlugManuallyEdited(true);
    }
    updateFormData({ ...formData, ...patch } as IProductCreateData);
  };

  // ── Admin meta data (key-value pairs used for admin search) ──
  const handleMetaChange = (meta: IProductCreateData["meta"]) => {
    updateFormData({ ...formData, meta } as IProductCreateData);
  };

  const handleVariantMetaChange = (
    index: number,
    variantMeta: IVariation["meta"],
  ) => {
    if (!formData?.variation || index >= formData.variation.length) return;
    const variation = [...formData.variation];
    variation[index] = { ...variation[index], meta: variantMeta };
    updateFormData({ ...formData, variation });
  };

  // Bulk meta panel result — fan out already computed by the panel helper
  const handleBulkVariantMetaApply = (updated: IVariation[]) => {
    updateFormData({ ...formData, variation: updated } as IProductCreateData);
  };

  const handleResetSlug = () => {
    setSlugManuallyEdited(false);
    updateFormData({
      ...formData,
      slug: slugifyText(formData?.name || ""),
    } as IProductCreateData);
  };

  // Versions keyed by the yet-unsaved product name (create mode)
  const versionsStorageKey = `ai-seo-versions:product:new:${formData.name}`;

  // Restore persisted versions once per draft
  useEffect(() => {
    try {
      const raw = localStorage.getItem(versionsStorageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.every((v) => v?.result?.content)) {
        setAiVersions(parsed.slice(0, MAX_VERSIONS));
        setActiveVersionIndex(0);
      }
    } catch {
      // Corrupt payload — start fresh
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (aiVersions.length === 0) return;
    try {
      localStorage.setItem(versionsStorageKey, JSON.stringify(aiVersions));
    } catch {
      // Storage full/unavailable — in-memory versions still work
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiVersions]);

  // Auto-detect when form content matches AI-generated content (e.g. copy-paste)
  useEffect(() => {
    if (aiVersions.length === 0 || !formData) return;
    const active = aiVersions[activeVersionIndex]?.result?.content;
    if (!active) return;

    const newApplied = new Set(appliedFields);
    let changed = false;

    const markIfMatch = (key: string, formVal: any, aiVal: any) => {
      if (formVal === aiVal && !newApplied.has(key)) {
        newApplied.add(key);
        changed = true;
      }
    };

    markIfMatch("description", formData.description, active.description || "");
    markIfMatch(
      "shortDescription",
      formData.shortDescription || "",
      active.shortDescription || "",
    );
    markIfMatch("seoTitle", formData.seoTitle || "", active.seoTitle || "");
    markIfMatch(
      "focusKeyphrase",
      formData.focusKeyphrase || "",
      active.focusKeyphrase || "",
    );
    markIfMatch(
      "seoDescription",
      formData.seoDescription || "",
      active.seoDescription || "",
    );

    const sortedFormTags = [...(formData.tags || [])].sort();
    const sortedAiTags = [...(active.tags || [])].sort();
    if (
      sortedFormTags.length === sortedAiTags.length &&
      sortedFormTags.every((t, i) => t === sortedAiTags[i]) &&
      !newApplied.has("tags")
    ) {
      newApplied.add("tags");
      changed = true;
    }

    if (changed) setAppliedFields(newApplied);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData, aiVersions, activeVersionIndex]);

  const handleVersionGenerated = (version: AIGenerationVersion) => {
    setAiVersions((prev) => [version, ...prev].slice(0, MAX_VERSIONS));
    setActiveVersionIndex(0);
  };

  const ALL_AI_FIELDS = productAiConfig.fields.map((f) => f.key);

  const handleApplyAIField = (
    field: keyof AiSeoContent,
    value: AiSeoContent[keyof AiSeoContent],
  ) => {
    updateFormData((prev: any) => {
      if (field === "tags" && Array.isArray(value)) {
        const merged = Array.from(new Set([...(prev.tags || []), ...value]));
        return { ...prev, tags: merged };
      }
      return { ...prev, [field]: value };
    });
    setAppliedFields((prev) => new Set([...prev, field as string]));
  };

  const handleApplyAllFromVersion = (version: AIGenerationVersion) => {
    const body: any =
      version.result.suggestedUpdateBody || version.result.content;
    updateFormData((prev: any) => ({
      ...prev,
      description: body.description ?? prev.description,
      shortDescription: body.shortDescription ?? prev.shortDescription,
      focusKeyphrase: body.focusKeyphrase ?? prev.focusKeyphrase,
      seoTitle: body.seoTitle ?? prev.seoTitle,
      seoDescription: body.seoDescription ?? prev.seoDescription,
      tags: body.tags ?? prev.tags,
    }));
    setAppliedFields((prev) => new Set([...prev, ...ALL_AI_FIELDS]));
  };

  const handleApplySuggestion = (
    field: AiSeoSuggestion["field"],
    value: string,
  ) => {
    if (field === "discount") {
      const parsed = parseFloat(value);
      if (!Number.isNaN(parsed)) {
        updateFormData({ ...formData, discount: parsed });
      }
    } else if (field === "name") {
      if (value.trim())
        updateFormData({
          ...formData,
          name: value.trim(),
        } as IProductCreateData);
    } else if (field === "slug") {
      const cleaned = value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "");
      if (cleaned) {
        setSlugManuallyEdited(true); // keep the applied slug on name changes
        updateFormData({ ...formData, slug: cleaned });
      }
    } else if (field === "tags") {
      const suggested = value
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
      if (suggested.length) {
        updateFormData({
          ...formData,
          tags: Array.from(new Set([...(formData.tags || []), ...suggested])),
        } as IProductCreateData);
      }
    }
    setAppliedFields((prev) => new Set([...prev, `suggestion:${field}`]));
  };

  const handleClearVersions = () => {
    setAiVersions([]);
    setActiveVersionIndex(0);
    setAppliedFields(new Set());
    try {
      localStorage.removeItem(versionsStorageKey);
    } catch {
      // ignore
    }
  };

  const onSkuChange = (value: string) => {
    if (!!formData.variation && formData.variation.length > 0) {
      updateFormData({
        ...formData,
        sku: value,
        variation: formData.variation.map((variation: IVariation) => {
          return { ...variation, sku: `${value}-${variation.id}` };
        }),
      });
    }
  };

  const onUnitPriceChange = (value: number) => {
    if (!!formData.variation && formData.variation.length > 0) {
      updateFormData({
        ...formData,
        unitPrice: value,
        variation: formData.variation.map((variation: IVariation) => {
          return { ...variation, unitPrice: value };
        }),
      });
    } else {
      updateFormData({
        ...formData,
        unitPrice: value,
      });
    }
  };

  const addNewVariation = () => {
    let arr = [];
    if (formData.variation.length > 0) {
      arr = [...formData.variation];
      //@ts-ignore
      let id = formData.variation[formData.variation.length - 1].id + 1;
      arr.push({
        ...defaultVariation,
        id,
        sku: `${formData.sku}-${id}`,
        unitPrice: isSameUnitPrice ? formData?.unitPrice : 0,
      });
    } else {
      arr.push({
        ...defaultVariation,
        sku: `${formData.sku}-${0}`,
        unitPrice: isSameUnitPrice ? formData?.unitPrice : 0,
      });
    }

    updateFormData({
      ...formData,
      //@ts-ignore
      variation: arr,
    });
  };

  const updateVariationData = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (!!formData && index < formData?.variation.length) {
      const { name, value } = e.target;
      formData.variation[index] = {
        ...formData?.variation[index],
        [name]: value,
      };
      updateFormData({ ...formData });
    }

    if (formData.variation && formData?.variation.length > 0) {
      const totalQuantity = formData?.variation.reduce(
        (sum, variant) =>
          Number(sum) +
          (isNaN(Number(variant?.quantity)) ? 0 : Number(variant?.quantity)),
        0,
      );
      updateFormData({
        ...formData,
        //@ts-ignore
        quantity: totalQuantity,
      });
    }
  };

  const handleVariantImagesChange = (
    variantId: string,
    images: (File | string)[],
  ) => {
    setVariantImages((prev) => ({
      ...prev,
      [variantId]: images,
    }));
  };

  const handleSameUnitPrice = (value: boolean) => {
    setSameunitPrice(value);

    onUnitPriceChange(value ? formData.unitPrice : 0.0);
  };

  const renderV1VariationView = () => {
    return (
      <V1VariationManager
        variations={formData.variation || []}
        variantImages={variantImages}
        readonly={false}
        showPrice={true}
        showVariantName={false}
        isSameUnitPrice={isSameUnitPrice}
        gridColumns={{ sm: "2", lg: "2" }}
        onUpdateVariation={updateVariationData}
        onDeleteVariation={(index) => {
          updateFormData((prev) => {
            return {
              ...prev,
              variation: prev?.variation.filter((__, i) => i !== index),
              quantity:
                prev?.quantity - (prev.variation?.[index]?.quantity || 0),
            };
          });
        }}
        onVariantImagesChange={handleVariantImagesChange}
        showMeta={true}
        onVariantMetaChange={handleVariantMetaChange}
        onBulkMetaApply={handleBulkVariantMetaApply}
      />
    );
  };

  const discardDialog = () => {
    return (
      <CustomAlertDialog
        title='Are You Sure?'
        description='This will discard all the changes'
        onSubmit={() => {
          updateFormData(defaultValue);
        }}>
        <button className='hidden' ref={dialogBtn}>
          show dialog
        </button>
      </CustomAlertDialog>
    );
  };

  const createProductAndExit = async () => {
    // Validate category selection
    if (!formData.categoryIds || formData.categoryIds.length === 0) {
      alert("Please select at least one category");
      return;
    }

    // Auto-populate categoryId from categoryIds if empty and categories exist
    if (
      (!formData.categoryId || formData.categoryId === "") &&
      formData.categoryIds?.length > 0
    ) {
      console.log(
        "Auto-populating categoryId from categoryIds[0]:",
        formData.categoryIds[0],
      );
      updateFormData({
        ...formData,
        categoryId: formData.categoryIds[0],
      });
      formData.categoryId = formData.categoryIds[0];
    }

    // Ensure categoryId matches categoryIds[0] for consistency
    if (
      formData.categoryId &&
      formData.categoryIds?.length > 0 &&
      formData.categoryId !== formData.categoryIds[0]
    ) {
      console.error("Category inconsistency detected:", {
        categoryId: formData.categoryId,
        categoryIds: formData.categoryIds,
        categoryIds0: formData.categoryIds[0],
      });
      alert(
        "Primary category must match the first selected category. Please reselect your categories.",
      );
      return;
    }

    // Validate imageGroups before submission - check for incomplete groups
    if (imageGroups.length > 0) {
      const { validGroups, invalidCount } = filterImageGroups(imageGroups);
      if (invalidCount > 0) {
        const incompleteGroups = imageGroups.filter(
          (g) => !validateImageGroup(g),
        );
        const groupList = incompleteGroups
          .map(
            (g) =>
              `• ${g.displayLabel || g.id} (${g.attribute || "no attribute"} - ${g.value || "no value"})`,
          )
          .join("\n");

        alert(
          `You have ${invalidCount} incomplete image group(s) that will not be saved:\n\n${groupList}\n\n` +
            `Please edit each group and set both the "attribute" and "value" fields before saving.\n\n` +
            `Incomplete groups are marked with an amber border and "Incomplete" badge.`,
        );
        return;
      }
    }

    // Prepare variant images for upload
    const allVariantImages = Object.values(variantImages).flat();
    const variantImageFileList = allVariantImages.filter(
      (img) => img instanceof File,
    ) as File[];

    // Build variant image mappings (one mapping per image)
    const variantImageMappings: IVariantImageMapping[] = [];
    let imageIndex = 0;

    for (const variant of formData.variation) {
      const images = variantImages[variant.id] || [];
      const fileImages = images.filter((img) => img instanceof File);

      // Create a mapping for each image
      for (let i = 0; i < fileImages.length; i++) {
        variantImageMappings.push({
          variantId: variant.id,
          imageIndex: imageIndex++,
        });
      }
    }

    // Prepare image group images for upload
    const imageGroupImageList: File[] = [];
    const imageGroupImageMappings: any[] = [];
    let groupImageIndex = 0;

    // Filter out incomplete imageGroups before processing
    console.log("addProduct - imageGroups before filtering:", imageGroups);

    const { validGroups: validImageGroups, invalidCount } =
      filterImageGroups(imageGroups);

    console.log("addProduct - imageGroups after filtering:", {
      validGroups: validImageGroups,
      invalidCount,
      totalOriginal: imageGroups.length,
    });

    // Log warning if incomplete groups were found
    if (invalidCount > 0) {
      console.warn(
        `Filtered out ${invalidCount} incomplete imageGroup(s) missing attribute or value`,
      );
    }

    for (const group of validImageGroups) {
      const groupImages = group.images.filter(
        (img) => img instanceof File,
      ) as File[];
      const startIndex = groupImageIndex;

      groupImages.forEach(() => {
        imageGroupImageMappings.push({
          groupId: group.id,
          imageIndex: groupImageIndex++,
        });
      });

      imageGroupImageList.push(...groupImages);
    }

    const productData = {
      ...formData,
      variantImages: variantImageFileList,
      variantImageMappings,
      imageGroups: validImageGroups.length > 0 ? validImageGroups : undefined,
      imageGroupImages:
        imageGroupImageList.length > 0 ? imageGroupImageList : undefined,
      imageGroupImageMappings:
        imageGroupImageMappings.length > 0
          ? imageGroupImageMappings
          : undefined,
    };

    // Log final data being sent to API for debugging
    console.log("addProduct - Sending data to API:", {
      imageGroupsCount: productData.imageGroups?.length || 0,
      imageGroupImagesCount: productData.imageGroupImages?.length || 0,
      imageGroupImageMappingsCount:
        productData.imageGroupImageMappings?.length || 0,
      imageGroups: productData.imageGroups,
    });

    const response = await createProduct(productData);
    if (!!response) {
      navigate("/products");
    }
  };

  const createProductAndContinue = async () => {
    // Validate category selection
    if (!formData.categoryIds || formData.categoryIds.length === 0) {
      alert("Please select at least one category");
      return;
    }

    // Auto-populate categoryId from categoryIds if empty and categories exist
    if (
      (!formData.categoryId || formData.categoryId === "") &&
      formData.categoryIds?.length > 0
    ) {
      console.log(
        "Auto-populating categoryId from categoryIds[0]:",
        formData.categoryIds[0],
      );
      updateFormData({
        ...formData,
        categoryId: formData.categoryIds[0],
      });
      formData.categoryId = formData.categoryIds[0];
    }

    // Ensure categoryId matches categoryIds[0] for consistency
    if (
      formData.categoryId &&
      formData.categoryIds?.length > 0 &&
      formData.categoryId !== formData.categoryIds[0]
    ) {
      console.error("Category inconsistency detected:", {
        categoryId: formData.categoryId,
        categoryIds: formData.categoryIds,
        categoryIds0: formData.categoryIds[0],
      });
      alert(
        "Primary category must match the first selected category. Please reselect your categories.",
      );
      return;
    }

    // Validate imageGroups before submission - check for incomplete groups
    if (imageGroups.length > 0) {
      const { validGroups, invalidCount } = filterImageGroups(imageGroups);
      if (invalidCount > 0) {
        const incompleteGroups = imageGroups.filter(
          (g) => !validateImageGroup(g),
        );
        const groupList = incompleteGroups
          .map(
            (g) =>
              `• ${g.displayLabel || g.id} (${g.attribute || "no attribute"} - ${g.value || "no value"})`,
          )
          .join("\n");

        alert(
          `You have ${invalidCount} incomplete image group(s) that will not be saved:\n\n${groupList}\n\n` +
            `Please edit each group and set both the "attribute" and "value" fields before saving.\n\n` +
            `Incomplete groups are marked with an amber border and "Incomplete" badge.`,
        );
        return;
      }
    }

    // Prepare variant images for upload
    const allVariantImages = Object.values(variantImages).flat();
    const variantImageFileList = allVariantImages.filter(
      (img) => img instanceof File,
    ) as File[];

    // Build variant image mappings (one mapping per image)
    const variantImageMappings: IVariantImageMapping[] = [];
    let imageIndex = 0;

    for (const variant of formData.variation) {
      const images = variantImages[variant.id] || [];
      const fileImages = images.filter((img) => img instanceof File);

      // Create a mapping for each image
      for (let i = 0; i < fileImages.length; i++) {
        variantImageMappings.push({
          variantId: variant.id,
          imageIndex: imageIndex++,
        });
      }
    }

    // Prepare image group images for upload
    const imageGroupImageList: File[] = [];
    const imageGroupImageMappings: any[] = [];
    let groupImageIndex = 0;

    // Filter out incomplete imageGroups before processing
    console.log("addProduct - imageGroups before filtering:", imageGroups);

    const { validGroups: validImageGroups, invalidCount } =
      filterImageGroups(imageGroups);

    console.log("addProduct - imageGroups after filtering:", {
      validGroups: validImageGroups,
      invalidCount,
      totalOriginal: imageGroups.length,
    });

    // Log warning if incomplete groups were found
    if (invalidCount > 0) {
      console.warn(
        `Filtered out ${invalidCount} incomplete imageGroup(s) missing attribute or value`,
      );
    }

    for (const group of validImageGroups) {
      const groupImages = group.images.filter(
        (img) => img instanceof File,
      ) as File[];
      const startIndex = groupImageIndex;

      groupImages.forEach(() => {
        imageGroupImageMappings.push({
          groupId: group.id,
          imageIndex: groupImageIndex++,
        });
      });

      imageGroupImageList.push(...groupImages);
    }

    const productData = {
      ...formData,
      variantImages: variantImageFileList,
      variantImageMappings,
      imageGroups: validImageGroups.length > 0 ? validImageGroups : undefined,
      imageGroupImages:
        imageGroupImageList.length > 0 ? imageGroupImageList : undefined,
      imageGroupImageMappings:
        imageGroupImageMappings.length > 0
          ? imageGroupImageMappings
          : undefined,
    };

    // Log final data being sent to API for debugging
    console.log("addProductAndContinue - Sending data to API:", {
      imageGroupsCount: productData.imageGroups?.length || 0,
      imageGroupImagesCount: productData.imageGroupImages?.length || 0,
      imageGroupImageMappingsCount:
        productData.imageGroupImageMappings?.length || 0,
      imageGroups: productData.imageGroups,
    });

    const response = await createProduct(productData);
    if (!!response) {
      // updateFormData({ ...defaultValue });
    }
  };

  return (
    <MobilePage
      title='Add Product'
      icon={<Package className='h-5 w-5 text-primary' />}
      subtitle='Create a new product with detailed information'>
      <div className='min-h-screen bg-muted/60 dark:bg-background'>
        <div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6 space-y-6 mobile:pb-[calc(9.5rem+env(safe-area-inset-bottom))]'>
          {/* Header Section */}
          <PageHeader
            className='hidden md:flex md:flex-row items-center md:justify-between md:gap-4'
            icon={<Package className='h-5 w-5' />}
            title='Add Product'
            subtitle='Create a new product with detailed information'
            actions={
              <div className='flex flex-1 items-center gap-2 justify-end float-right w-full'>
                <AIGenerateButton
                  onClick={() => setIsAISheetOpen(true)}
                  disabled={!formData.name}
                />
                <div className='hidden md:flex items-center gap-2'>
                  <button
                    onClick={() => {
                      if (dialogBtn?.current) {
                        //@ts-ignore
                        dialogBtn.current.click();
                      }
                    }}
                    className='inline-flex items-center text-[12px] gap-1.5 px-3 h-8 text-sm font-normal text-muted-foreground bg-background border border-border/60 rounded-lg hover:bg-muted hover:border-border transition-all duration-150 shadow-sm'>
                    <XCircle className='h-4 w-4' />
                    <span>Discard</span>
                  </button>
                  <button
                    onClick={() => createProductAndContinue()}
                    className='inline-flex items-center text-[12px] gap-1.5 px-3 h-8 text-sm font-normal text-muted-foreground bg-background border border-border/60 rounded-lg hover:bg-muted hover:border-border transition-all duration-150 shadow-sm'>
                    <Save className='h-4 w-4' />
                    Save & Continue
                  </button>
                  <button
                    onClick={() => createProductAndExit()}
                    className='inline-flex items-center text-[12px] gap-1.5 px-4 h-8 text-sm font-normal text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 active:bg-indigo-800 transition-all duration-150'>
                    <Save className='h-4 w-4' />
                    Save Product
                  </button>
                </div>
              </div>
            }
          />

          <ProductSummaryBar
            imageSrc={formData.thumbnail
                ? URL.createObjectURL(formData.thumbnail)
                : undefined}
            name={formData.name || "New product"}
            sku={formData.sku}
            categoryCount={formData.categoryIds?.length || 0}
            variantCount={formData.variation?.length || 0}
            quantity={formData.quantity}
            active={formData.active}
            onActiveChange={(checked) =>
              updateFormData({ ...formData, active: checked })
            }
          />

          {/* Tabbed Layout */}
          <div className='bg-background rounded-xl border border-border overflow-hidden'>
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className='w-full'>
              <ProductFormTabsList
                variantCount={formData.variation?.length || 0}
                photoCount={
                  (formData.thumbnail ? 1 : 0) + (formData.images?.length || 0)
                }
                hasSizeGuide={!!formData.sizeGuideImage}
              />

              {/* ── Basic Info Tab ── */}
              <TabsContent
                value='basic'
                className='p-4 md:p-6 mt-0 focus-visible:outline-none'>
                <div className='grid gap-6'>
                  <div className='space-y-4'>
                    <div className='space-y-2'>
                      <Label
                        htmlFor='name'
                        className='text-sm font-medium text-foreground'>
                        Product Name <span className='text-red-500'>*</span>
                      </Label>
                      <Input
                        id='name'
                        name='name'
                        type='text'
                        value={formData?.name}
                        onChange={handleChange}
                        placeholder='Enter product name'
                        className='h-10'
                        required
                      />
                    </div>

                    <div className='space-y-2'>
                      <Label
                        htmlFor='description'
                        className='text-sm font-medium text-foreground'>
                        Description
                      </Label>
                      <TiptapEditor
                        content={formData?.description || ""}
                        onChange={handleDescriptionChange}
                        placeholder='Describe your product features, benefits, and specifications...'
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* ── Details Tab ── */}
              <TabsContent
                value='details'
                className='p-4 md:p-6 mt-0 focus-visible:outline-none'>
                <div className='grid gap-6 md:grid-cols-2'>
                  <div className='space-y-4'>
                    <div className='space-y-1'>
                      <h3 className='text-base font-semibold text-foreground'>
                        Category & Identification
                      </h3>
                      <p className='text-sm text-muted-foreground'>
                        Organize and identify your product
                      </p>
                    </div>
                    <MultiCategorySelect
                      categories={categories}
                      selectedCategoryIds={formData?.categoryIds || []}
                      primaryCategoryId={formData?.categoryId || ""}
                      setSelectedCategoryIds={(ids: string[]) => {
                        updateFormData({
                          ...formData,
                          categoryIds: ids,
                        });
                      }}
                      setPrimaryCategoryId={(id: string) => {
                        updateFormData({
                          ...formData,
                          categoryId: id,
                        });
                      }}
                    />

                    <div className='space-y-2'>
                      <Label
                        htmlFor='product-sku'
                        className='text-sm font-medium text-foreground'>
                        Product SKU <span className='text-red-500'>*</span>
                      </Label>
                      <Input
                        id='product-sku'
                        name='sku'
                        type='text'
                        value={formData?.sku}
                        onChange={handleChange}
                        placeholder='Enter unique SKU'
                        className='h-10 font-mono'
                        required
                      />
                      <p className='text-xs text-muted-foreground'>
                        Stock Keeping Unit - unique identifier
                      </p>
                    </div>

                    <div className='space-y-2'>
                      <Label
                        htmlFor='brand'
                        className='text-sm font-medium text-foreground'>
                        Brand
                      </Label>
                      <Input
                        id='brand'
                        name='brand'
                        type='text'
                        value={formData?.brand || ""}
                        onChange={handleChange}
                        placeholder='e.g. Samsung'
                        className='h-10'
                      />
                      <p className='text-xs text-muted-foreground'>
                        Used for SEO content and AI generation
                      </p>
                    </div>
                  </div>

                  <div className='space-y-4'>
                    <div className='space-y-1'>
                      <h3 className='text-base font-semibold text-foreground'>
                        Pricing & Inventory
                      </h3>
                      <p className='text-sm text-muted-foreground'>
                        Set price and stock quantity
                      </p>
                    </div>
                    <div className='space-y-2'>
                      <Label
                        htmlFor='product-unit-price'
                        className='text-sm font-medium text-foreground'>
                        Unit Price <span className='text-red-500'>*</span>
                      </Label>
                      <Input
                        id='product-unit-price'
                        name='unitPrice'
                        type='number'
                        value={formData?.unitPrice}
                        onChange={handleChange}
                        placeholder='0.00'
                        className='h-10'
                        min='0'
                        step='0.01'
                        required
                      />
                    </div>

                    <div className='space-y-2'>
                      <Label
                        htmlFor='quantity'
                        className='text-sm font-medium text-foreground'>
                        Total Quantity
                      </Label>
                      <Input
                        id='quantity'
                        name='quantity'
                        type='number'
                        value={formData?.quantity}
                        onChange={handleChange}
                        placeholder='0'
                        className={`h-10 ${hasVariation ? "bg-muted text-muted-foreground cursor-not-allowed" : ""}`}
                        min='0'
                        disabled={hasVariation}
                      />
                      {hasVariation && (
                        <p className='text-xs text-muted-foreground'>
                          Added up from your variants
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* ── Pricing Tab ── */}
              <TabsContent
                value='pricing'
                className='p-4 md:p-6 mt-0 focus-visible:outline-none'>
                <div className='grid gap-6 md:grid-cols-2'>
                  <div className='space-y-4'>
                    <div className='space-y-1'>
                      <h3 className='text-base font-semibold text-foreground'>
                        Discount
                      </h3>
                      <p className='text-sm text-muted-foreground'>
                        Set product discount rules
                      </p>
                    </div>
                    <div className='space-y-2'>
                      <Label
                        htmlFor='discount-type'
                        className='text-sm font-medium text-foreground'>
                        Discount Type
                      </Label>
                      <Select
                        value={formData?.discountType}
                        onValueChange={(value) => {
                          updateFormData({
                            ...formData,
                            discountType: value,
                          });
                        }}>
                        <SelectTrigger id='discount-type' className='h-10'>
                          <SelectValue placeholder='Select discount type' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='%'>Percentage (%)</SelectItem>
                          <SelectItem value='-'>Fixed Amount</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className='space-y-2'>
                      <Label
                        htmlFor='discount'
                        className='text-sm font-medium text-foreground'>
                        Discount Value
                      </Label>
                      <Input
                        id='discount'
                        name='discount'
                        type='number'
                        value={formData?.discount}
                        onChange={(e) =>
                          updateFormData({
                            ...formData,
                            discount: Number(e.target?.value),
                          })
                        }
                        placeholder='0'
                        className='h-10'
                        min='0'
                        step={formData?.discountType === "%" ? "1" : "0.01"}
                      />
                      {formData?.discountType && (
                        <p className='text-xs text-muted-foreground'>
                          {formData?.discountType === "%"
                            ? "Enter percentage (0-100)"
                            : "Enter fixed amount to deduct"}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className='space-y-4'>
                    <div className='space-y-1'>
                      <h3 className='text-base font-semibold text-foreground'>
                        Commission
                      </h3>
                      <p className='text-sm text-muted-foreground'>
                        Set seller commission rules
                      </p>
                    </div>
                    <div className='space-y-2'>
                      <Label
                        htmlFor='commission-type'
                        className='text-sm font-medium text-foreground'>
                        Commission Type
                      </Label>
                      <Select
                        value={formData?.commissionType || "none"}
                        onValueChange={(value) => {
                          updateFormData({
                            ...formData,
                            commissionType: value as
                              | "percentage"
                              | "fixed"
                              | "none",
                            commissionRate:
                              value === "none" ? 0 : formData.commissionRate,
                          });
                        }}>
                        <SelectTrigger id='commission-type' className='h-10'>
                          <SelectValue placeholder='Select commission type' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='none'>No Commission</SelectItem>
                          <SelectItem value='percentage'>
                            Percentage (%)
                          </SelectItem>
                          <SelectItem value='fixed'>Fixed Amount</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {(formData?.commissionType === "percentage" ||
                      formData?.commissionType === "fixed") && (
                      <div className='space-y-2'>
                        <Label
                          htmlFor='commission-rate'
                          className='text-sm font-medium text-foreground'>
                          {formData?.commissionType === "percentage"
                            ? "Commission Rate (%)"
                            : "Commission Amount"}
                        </Label>
                        <Input
                          id='commission-rate'
                          type='number'
                          value={formData?.commissionRate || 0}
                          onChange={(e) =>
                            updateFormData({
                              ...formData,
                              commissionRate: parseFloat(e.target.value) || 0,
                            })
                          }
                          min='0'
                          max={
                            formData?.commissionType === "percentage"
                              ? 100
                              : undefined
                          }
                          step='0.01'
                          placeholder={
                            formData?.commissionType === "percentage"
                              ? "Enter percentage (e.g., 5 for 5%)"
                              : "Enter fixed amount"
                          }
                          className='h-10'
                        />
                        <p className='text-xs text-muted-foreground'>
                          {formData?.commissionType === "percentage"
                            ? "This percentage of the product price will be paid as commission"
                            : "This fixed amount will be paid as commission per item"}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* ── Variations Tab ── */}
              <TabsContent
                value='variations'
                className='p-4 md:p-6 mt-0 focus-visible:outline-none'>
                <div className='space-y-6'>
                  <VariationSettings
                    hasVariation={hasVariation}
                    onHasVariationChange={(value) => {
                      setHasVariation(value);
                      if (!value) {
                        updateFormData({ ...formData, variation: [] });
                      }
                    }}
                    isSameUnitPrice={isSameUnitPrice}
                    onSameUnitPriceChange={handleSameUnitPrice}
                  />

                  {hasVariation && (
                    <Tabs
                      value={variationTab}
                      onValueChange={setVariationTab}
                      className='w-full'>
                      <VariationModePicker />
                      <TabsContent value='v1' className='mt-6'>
                        {renderV1VariationView()}
                      </TabsContent>
                      <TabsContent value='v2' className='mt-6'>
                        <V2SimpleVariationManager
                          formData={formData}
                          updateFormData={updateFormData}
                          isSameUnitPrice={isSameUnitPrice}
                          mode='create'
                        />
                      </TabsContent>
                    </Tabs>
                  )}

                  {hasVariation && variationTab === "v1" && (
                    <button
                      type='button'
                      onClick={addNewVariation}
                      className='inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border text-sm font-medium text-indigo-600 transition-colors hover:border-indigo-400 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-400 dark:hover:bg-indigo-950/30'>
                      <PlusCircle className='h-4 w-4' />
                      Add variant
                    </button>
                  )}
                </div>
              </TabsContent>

              {/* ── Images Tab ── */}
              <TabsContent
                value='images'
                className='p-4 md:p-6 mt-0 focus-visible:outline-none'>
                <div className='space-y-8'>
                  <ProductPhotosPanel
                    thumbnailSrc={
                      formData?.thumbnail
                        ? URL.createObjectURL(formData.thumbnail)
                        : undefined
                    }
                    thumbnailRef={fileRef}
                    onThumbnailChange={(e) => {
                      //@ts-ignore
                      const file = e.target.files[0];
                      updateFormData({
                        ...formData,
                        thumbnail: file,
                      });
                    }}
                    onThumbnailPick={() => {
                      if (!!fileRef) {
                        //@ts-ignore
                        fileRef.current.click();
                      }
                    }}
                    gallerySrcs={(formData?.images || []).map((imgData) =>
                      URL.createObjectURL(imgData),
                    )}
                    galleryRef={fileRef2}
                    onGalleryChange={(e) => {
                      //@ts-ignore
                      const file = e.target.files?.[0];
                      if (file) {
                        updateFormData({
                          ...formData,
                          images: [...formData?.images, file],
                        });
                      }
                    }}
                    onGalleryPick={() => {
                      if (!!fileRef2) {
                        //@ts-ignore
                        fileRef2.current.click();
                      }
                    }}
                    onGalleryRemove={(index) => {
                      const newImages = formData.images.filter(
                        (_, i) => i !== index,
                      );
                      updateFormData({
                        ...formData,
                        images: newImages,
                      });
                    }}
                    onOpenSizeGuide={() => setActiveTab("size-guide")}
                  />

                  <div className='border-t border-border pt-8'>
                    <ImageGroupManager
                      imageGroups={imageGroups}
                      variations={formData.variation || []}
                      onImageGroupsChange={setImageGroups}
                      mode='create'
                    />
                  </div>
                </div>
              </TabsContent>

              {/* ── Size Guide Tab ── */}
              <TabsContent
                value='size-guide'
                className='p-4 md:p-6 mt-0 focus-visible:outline-none'>
                <SizeGuidePanel
                  src={
                    formData?.sizeGuideImage
                      ? URL.createObjectURL(formData.sizeGuideImage)
                      : undefined
                  }
                  inputRef={sizeGuideFileRef}
                  onFileChange={(e) => {
                    //@ts-ignore
                    const file = e.target.files[0];
                    if (!file) return;
                    updateFormData({
                      ...formData,
                      sizeGuideImage: file,
                    });
                  }}
                  onPick={() => {
                      if (!!sizeGuideFileRef) {
                        //@ts-ignore
                        sizeGuideFileRef.current.click();
                      }
                    }}
                  onRemove={() =>
                    updateFormData({
                      ...formData,
                      sizeGuideImage: null,
                    })
                  }
                  onOpenImages={() => setActiveTab("images")}
                />
              </TabsContent>

              {/* ── SEO Tab ── */}
              <TabsContent
                value='seo'
                className='p-4 md:p-6 mt-0 focus-visible:outline-none'>
                <div className='space-y-1 mb-4'>
                  <h3 className='text-base font-semibold text-foreground'>
                    SEO Settings
                  </h3>
                  <p className='text-sm text-muted-foreground'>
                    Optimize your product for search engines
                  </p>
                </div>
                <ProductSeoCard
                  value={{
                    slug: formData?.slug || "",
                    shortDescription: formData?.shortDescription || "",
                    focusKeyphrase: formData?.focusKeyphrase || "",
                    seoTitle: formData?.seoTitle || "",
                    seoDescription: formData?.seoDescription || "",
                    tags: formData?.tags || [],
                  }}
                  onChange={handleSeoChange}
                  onResetSlug={handleResetSlug}
                  slugManuallyEdited={slugManuallyEdited}
                />
              </TabsContent>

              {/* ── Meta Data Tab ── */}
              <TabsContent
                value='meta'
                className='p-4 md:p-6 mt-0 focus-visible:outline-none'>
                <div className='space-y-1 mb-4'>
                  <h3 className='text-base font-semibold text-foreground'>
                    Meta Data
                  </h3>
                  <p className='text-sm text-muted-foreground'>
                    Custom key-value data for admin-panel product search (e.g.
                    age, material). Not shown on the storefront.
                  </p>
                </div>
                <MetaEntriesEditor
                  value={formData?.meta || []}
                  onChange={handleMetaChange}
                />
              </TabsContent>
            </Tabs>
          </div>

          {/* Mobile Bottom Action Bar — floats above the global bottom tab bar */}
          <div className='mobile:block hidden fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-40 bg-background/95 backdrop-blur-md border-t border-border px-4 py-3'>
            <div className='flex gap-3'>
              <button
                variant='outline'
                className='m3-ripple flex-1 h-11 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-muted-foreground bg-background border border-border rounded-full'
                onClick={() => dialogBtn?.current?.click()}>
                <XCircle className='w-4 h-4' />
                Discard
              </button>
              <button
                className='m3-ripple flex-1 h-11 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-full'
                onClick={createProductAndExit}>
                <Save className='w-4 h-4' />
                Save
              </button>
            </div>
          </div>

          {/* AI Versions Sheet */}
          <AIVersionsSheet
            open={isAISheetOpen}
            onOpenChange={setIsAISheetOpen}
            entity={productAiConfig}
            mode='create'
            entityName={formData.name || "New Product"}
            extraPayload={{
              categoryId: formData.categoryId || null,
              brand: formData.brand || undefined,
              price: formData.unitPrice || undefined,
            }}
            versions={aiVersions}
            activeIndex={activeVersionIndex}
            onSelectVersion={setActiveVersionIndex}
            onVersionGenerated={handleVersionGenerated}
            onApplyField={handleApplyAIField}
            onApplyAll={handleApplyAllFromVersion}
            onApplySuggestion={handleApplySuggestion}
            onClear={handleClearVersions}
            appliedFields={appliedFields}
          />

          {discardDialog()}
        </div>
      </div>
    </MobilePage>
  );
};

export default AddProduct;
