import { useMemo } from "react";
import {
  AssistantRuntimeProvider,
  useAssistantDataUI,
} from "@assistant-ui/react";
import { Thread } from "../assistant-ui/elements/thread.aui";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "../ui/resizable";
import ArtifactPanel from "./artifacts/ArtifactPanel";
import { useArtifactViewer } from "./artifacts/useArtifactViewer";
import ArtifactInlineCard from "./artifacts/ArtifactInlineCard";
import AssistantComposerFilters from "./AssistantComposerFilters";
import { useAssistantRuntime, type UiMessage } from "./useAssistantRuntime";

export interface AssistantRuntimeApi {
  runtime: ReturnType<typeof useAssistantRuntime>["runtime"];
  hydrateSession: (id: string) => Promise<void>;
  reset: () => void;
  setPendingContext?: ReturnType<typeof useAssistantRuntime>["setPendingContext"];
  pendingContextLabel?: ReturnType<typeof useAssistantRuntime>["pendingContextLabel"];
}

interface AssistantThreadProps {
  /** Sheet mode: fill parent height, compact composer */
  embedded?: boolean;
  /**
   * Externally owned runtime — the /assistant page creates it (so the
   * sessions sidebar can call hydrateSession/reset). The header sheet
   * omits this and lets the thread own its own runtime.
   */
  runtimeApi?: AssistantRuntimeApi;
  /** Notify the parent of the active session (sidebar highlight) */
  onSessionIdChange?: (sessionId: string | undefined) => void;
  /** Notify the parent to refresh its session list (after each answer) */
  onSessionsRefresh?: () => void;
  /** Surface stream errors as toasts */
  onError?: (message: string) => void;
}

/** Registers the inline artifact card as the `data-artifact` part renderer. */
const ArtifactDataUI = () => {
  useAssistantDataUI({ name: "artifact", render: ArtifactInlineCard as never });
  return null;
};

/**
 * assistant-ui thread host. Renders the Thread and the artifact panel as
 * flex siblings (split view on the full page; full takeover in the
 * narrower embedded sheet) — message state lives in useAssistantRuntime
 * (owned here or by the parent).
 */
const AssistantThread = ({
  embedded = false,
  runtimeApi,
  onSessionIdChange,
  onSessionsRefresh,
  onError,
}: AssistantThreadProps) => {
  const internalApi = useAssistantRuntime({
    onSessionIdChange,
    onSessionsRefresh,
    onError,
  });
  const api = runtimeApi ?? internalApi;
  const artifact = useArtifactViewer((s) => s.artifact);

  const ComposerExtra = useMemo(() => {
    const setPendingContext = api.setPendingContext;
    if (!setPendingContext) return undefined;
    const labelAtRender = api.pendingContextLabel ?? null;
    return () => (
      <AssistantComposerFilters activeLabel={labelAtRender} onChange={setPendingContext} />
    );
  }, [api.setPendingContext, api.pendingContextLabel]);

  const threadView = <Thread components={ComposerExtra ? { ComposerExtra } : undefined} />;

  if (embedded) {
    // Sheet is too narrow for side-by-side — the artifact takes over
    // entirely when open, no resize needed.
    return (
      <AssistantRuntimeProvider runtime={api.runtime}>
        <ArtifactDataUI />
        <div className='flex h-full min-h-0 flex-col'>
          {artifact ? <ArtifactPanel variant='full' /> : <div className='min-h-0 flex-1'>{threadView}</div>}
        </div>
      </AssistantRuntimeProvider>
    );
  }

  return (
    <AssistantRuntimeProvider runtime={api.runtime}>
      <ArtifactDataUI />
      <div className='flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-none border bg-card'>
        {artifact ? (
          <ResizablePanelGroup direction='horizontal' className='min-h-0 flex-1'>
            <ResizablePanel defaultSize={65} minSize={35} className='flex min-h-0 flex-col'>
              {threadView}
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={35} minSize={22} maxSize={60} className='flex min-h-0 flex-col'>
              <ArtifactPanel variant='panel' />
            </ResizablePanel>
          </ResizablePanelGroup>
        ) : (
          <div className='min-h-0 flex-1'>{threadView}</div>
        )}
      </div>
    </AssistantRuntimeProvider>
  );
};

export default AssistantThread;
export type { UiMessage };
