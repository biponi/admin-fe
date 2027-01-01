// Tab strip shared by the create and edit product forms. Presentational only.
import React from "react";
import {
  DollarSign,
  FileText,
  Image,
  Layers,
  Package,
  Ruler,
  Search,
  Table2,
} from "lucide-react";
import { TabsList, TabsTrigger } from "../../../../components/ui/tabs";

interface ProductFormTabsListProps {
  variantCount: number;
  photoCount: number;
  hasSizeGuide: boolean;
}

export const ProductFormTabsList: React.FC<ProductFormTabsListProps> = ({
  variantCount,
  photoCount,
  hasSizeGuide,
}) => {
  const tabs = [
    { value: "basic", icon: FileText, label: "Basic Info" },
    { value: "details", icon: Package, label: "Details" },
    { value: "pricing", icon: DollarSign, label: "Pricing" },
    {
      value: "variations",
      icon: Layers,
      label: "Variations",
      note: variantCount || null,
    },
    { value: "images", icon: Image, label: "Images", note: photoCount || null },
    {
      value: "size-guide",
      icon: Ruler,
      label: "Size Guide",
      note: hasSizeGuide ? "Added" : null,
    },
    { value: "seo", icon: Search, label: "SEO" },
    { value: "meta", icon: Table2, label: "Meta Data" },
  ];

  return (
    <div className='border-b border-border'>
      <TabsList className='flex h-auto justify-start gap-0 overflow-x-auto rounded-none bg-transparent p-0 scrollbar-hide'>
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className='relative flex flex-shrink-0 items-center gap-2 rounded-none border-b-2 border-transparent px-4 py-4 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 focus-visible:ring-offset-0 data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent data-[state=active]:text-indigo-600 data-[state=active]:shadow-none dark:data-[state=active]:border-indigo-400 dark:data-[state=active]:text-indigo-400'>
            <tab.icon className='h-4 w-4' />
            <span className='whitespace-nowrap'>{tab.label}</span>
            {tab.note && (
              <span className='rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-medium leading-none tabular-nums text-muted-foreground'>
                {tab.note}
              </span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
    </div>
  );
};
