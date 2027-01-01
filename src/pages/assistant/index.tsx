import { useCallback, useEffect, useMemo, useState } from "react";
import { History, MessageSquare, Plus, RefreshCw, Search } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "../../components/ui/sheet";
import { Skeleton } from "../../components/ui/skeleton";
import { TooltipIconButton } from "../../components/assistant-ui/elements/tooltip-icon-button";
import AssistantThread, {
  type AssistantRuntimeApi,
} from "../../components/assistant/AssistantThread";
import {
  Mascot,
  SeasonalBackdrop,
  announceHikariVersion,
} from "../../components/assistant/Mascot";
import { useAssistantRuntime } from "../../components/assistant/useAssistantRuntime";
import { listSessions, type SessionSummary } from "../../api/assistant";
import { hikari, getHikariTitle } from "../../lib/hikari";

/** "Today 14:32" / "12 Nov" style stamp for session rows. */
const formatSessionTime = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  return sameDay
    ? date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

interface SessionListProps {
  sessions: SessionSummary[];
  activeId: string | undefined;
  loading: boolean;
  onSelect: (id: string) => void;
}

/** Session list — rendered inside the history sheet (opened via the header icon). */
const SessionList = ({
  sessions,
  activeId,
  loading,
  onSelect,
}: SessionListProps) => {
  if (loading) {
    return (
      <div className='space-y-2 p-2'>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className='space-y-1.5 rounded-md p-2'>
            <Skeleton className='h-4 w-3/4' />
            <Skeleton className='h-3 w-1/2' />
          </div>
        ))}
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className='flex flex-col items-center gap-2 p-6 pt-10 text-center'>
        <MessageSquare className='h-6 w-6 text-muted-foreground/50' />
        <p className='text-xs text-muted-foreground'>No sessions yet</p>
        <p className='text-[11px] text-muted-foreground/70'>
          Your conversations will appear here
        </p>
      </div>
    );
  }

  return (
    <div className='space-y-1 p-2'>
      {sessions.map((s) => (
        <button
          key={s.sessionId}
          onClick={() => onSelect(s.sessionId)}
          className={`group w-full rounded-md px-2.5 py-2 text-left transition-colors ${
            s.sessionId === activeId ? "bg-accent" : "hover:bg-accent/60"
          }`}>
          <span className='flex items-baseline justify-between gap-2'>
            <span className='min-w-0 flex-1 truncate text-sm font-medium'>
              {s.title || "Untitled"}
            </span>
            <span className='shrink-0 text-[10px] tabular-nums text-muted-foreground'>
              {formatSessionTime(s.updatedAt)}
            </span>
          </span>
          <span className='mt-0.5 block truncate text-xs text-muted-foreground'>
            {s.preview || "—"}
          </span>
        </button>
      ))}
    </div>
  );
};

/**
 * Full-page assistant: a compact ChatGPT/Claude-style header (history icon +
 * name + new-chat icon) + assistant-ui thread — history lives behind the
 * icon in a slide-over sheet on demand instead of a persistent sidebar, so
 * the thread gets the full width/height. The runtime lives here so the
 * sheet can hydrate/reset the thread without remounting it (the header
 * sheet owns its own runtime instead).
 */
const AssistantPage = () => {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [query, setQuery] = useState("");
  const [sessionsOpen, setSessionsOpen] = useState(false);

  const {
    runtime,
    hydrateSession,
    reset,
    setPendingContext,
    pendingContextLabel,
  } = useAssistantRuntime({
    onSessionIdChange: setSessionId,
    onSessionsRefresh: () => void refreshSessions(),
    onError: (message) => toast.error(message),
  });

  const runtimeApi: AssistantRuntimeApi = {
    runtime,
    hydrateSession,
    reset,
    setPendingContext,
    pendingContextLabel,
  };

  const refreshSessions = useCallback(async () => {
    setSessionsLoading(true);
    const result = await listSessions();
    if (result.success && result.data) setSessions(result.data.sessions);
    setSessionsLoading(false);
  }, []);

  useEffect(() => {
    refreshSessions();
  }, [refreshSessions]);

  useEffect(() => {
    void announceHikariVersion([
      "Flexible report filters",
      "Faster multi-step answers",
      "Follow-up suggestions",
    ]);
  }, []);

  const filteredSessions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        (s.title || "").toLowerCase().includes(q) ||
        (s.preview || "").toLowerCase().includes(q),
    );
  }, [sessions, query]);

  const newChat = () => {
    reset();
    setSessionsOpen(false);
  };

  const loadSession = async (id: string) => {
    await hydrateSession(id);
    setSessionsOpen(false);
  };

  return (
    <div className='relative isolate flex h-[calc(100dvh-84px)] min-h-0 flex-col gap-0 overflow-hidden md:h-[calc(100vh-80px)] '>
      <SeasonalBackdrop />
      {/* Page header — icon-only buttons (ChatGPT/Claude style) so it stays
          a single slim row; history lives in the sheet below, not a
          persistent sidebar, so the thread gets the rest of the height. */}
      <div className='flex shrink-0 items-center justify-between gap-2 bg-white px-3 py-2 shadow-sm dark:bg-background md:rounded-none'>
        <div className='flex min-w-0 items-center gap-1'>
          <TooltipIconButton
            tooltip='History'
            variant='ghost'
            size='icon'
            className='h-8 w-8'
            onClick={() => setSessionsOpen(true)}>
            <History className='h-4 w-4' />
          </TooltipIconButton>
          <h1
            className={`flex min-w-0 items-center gap-2 truncate text-sm font-semibold ${hikari.heading}`}>
            <Mascot size={28} label='' />
            {getHikariTitle()}
          </h1>
        </div>
        <TooltipIconButton
          tooltip='New chat'
          variant='ghost'
          size='icon'
          className='h-8 w-8'
          onClick={newChat}>
          <Plus className='h-4 w-4' />
        </TooltipIconButton>
      </div>

      <AssistantThread
        runtimeApi={runtimeApi}
        onError={(m) => toast.error(m)}
      />

      {/* Session history — slide-over sheet opened from the header icon */}
      <Sheet open={sessionsOpen} onOpenChange={setSessionsOpen}>
        <SheetContent side='left' className='w-72 p-0 flex flex-col gap-0'>
          <SheetHeader className='flex flex-row items-center justify-between space-y-0 border-b px-3 py-3'>
            <SheetTitle className='flex items-center gap-2 text-sm font-medium'>
              <History className='h-4 w-4' /> History
            </SheetTitle>
            <Button
              variant='ghost'
              size='icon'
              className='h-7 w-7'
              onClick={() => void refreshSessions()}
              title='Refresh sessions'>
              <RefreshCw className='h-3.5 w-3.5' />
            </Button>
          </SheetHeader>
          <div className='relative border-b p-2'>
            <Search className='pointer-events-none absolute left-4.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground' />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search sessions'
              className='h-8 pl-8 text-xs'
            />
          </div>
          <div className='min-h-0 flex-1 overflow-y-auto overscroll-contain'>
            <SessionList
              sessions={filteredSessions}
              activeId={sessionId}
              loading={sessionsLoading}
              onSelect={loadSession}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default AssistantPage;
