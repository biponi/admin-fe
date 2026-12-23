import { useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";
import { Copy, Check, X } from "lucide-react";
import { useArtifactViewer } from "./useArtifactViewer";
import ArtifactChart from "./ArtifactChart";
import ArtifactTable from "./ArtifactTable";
import ArtifactDoc from "./ArtifactDoc";
import CodeBlock from "../CodeBlock";
import { Button } from "../../ui/button";
import { cn } from "../../../lib/utils";

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable — nothing sensible to do
    }
  };
  return (
    <Button variant='ghost' size='icon' onClick={onCopy} title='Copy' className='h-7 w-7'>
      {copied ? <Check className='h-3.5 w-3.5' /> : <Copy className='h-3.5 w-3.5' />}
    </Button>
  );
};

interface ArtifactPanelProps {
  /** "panel": fixed-width sidebar, flex sibling of the thread (desktop /
   *  full page). "full": takes over 100% of the host (embedded sheet, where
   *  there isn't room for thread + panel side by side). */
  variant?: "panel" | "full";
}

/**
 * Persistent artifact viewer — opens from the inline ArtifactInlineCard.
 * Renders as a flex sibling of the thread (not an overlay/modal), closer to
 * Claude.ai's split-view artifacts. Preview tab renders the artifact
 * (chart / sheet / doc); Source tab shows the raw markdown or JSON payload
 * with copy. Rendered once per chat host (page + header sheet).
 */
const ArtifactPanel = ({ variant = "panel" }: ArtifactPanelProps) => {
  const artifact = useArtifactViewer((s) => s.artifact);
  const close = useArtifactViewer((s) => s.close);

  const sourceText = useMemo(() => {
    if (!artifact) return "";
    if (artifact.kind === "doc") {
      return (artifact.payload as { markdown?: string }).markdown ?? "";
    }
    return JSON.stringify(artifact.payload, null, 2);
  }, [artifact]);

  if (!artifact) return null;

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col gap-3 overflow-hidden bg-background p-5 animate-in fade-in duration-200",
        variant === "panel" && "slide-in-from-right",
      )}
    >
      <div className='flex items-start justify-between gap-2'>
        <div className='min-w-0 space-y-0.5'>
          <p className='truncate text-base font-semibold leading-snug'>{artifact.title}</p>
          <p className='text-xs capitalize text-muted-foreground'>
            {artifact.kind} artifact
            {artifact.streaming ? " · generating…" : ""}
          </p>
        </div>
        <Button variant='ghost' size='icon' onClick={close} title='Close' className='h-7 w-7 shrink-0'>
          <X className='h-3.5 w-3.5' />
        </Button>
      </div>

      <Tabs defaultValue='preview' className='flex min-h-0 flex-1 flex-col gap-3'>
        <div className='flex items-center justify-between'>
          <TabsList>
            <TabsTrigger value='preview'>Preview</TabsTrigger>
            <TabsTrigger value='source'>Source</TabsTrigger>
          </TabsList>
          <CopyButton text={sourceText} />
        </div>

        <TabsContent value='preview' className='min-h-0 flex-1 overflow-auto'>
          {artifact.kind === "chart" && <ArtifactChart payload={artifact.payload as never} />}
          {artifact.kind === "sheet" && <ArtifactTable payload={artifact.payload as never} />}
          {artifact.kind === "doc" && <ArtifactDoc payload={artifact.payload as never} />}
        </TabsContent>

        <TabsContent value='source' className='min-h-0 flex-1 overflow-auto'>
          <CodeBlock
            code={sourceText || "—"}
            language={artifact.kind === "doc" ? "markdown" : "json"}
            className='max-h-full overflow-auto'
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ArtifactPanel;
