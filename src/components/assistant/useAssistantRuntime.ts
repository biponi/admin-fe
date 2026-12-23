import { useCallback, useMemo, useRef, useState } from "react";
import { useExternalStoreRuntime, type AppendMessage, type ThreadMessageLike } from "@assistant-ui/react";
import {
  askAssistant,
  getSession,
  type ToolEndEvent,
  type ToolStartEvent,
  type StoredMessage,
} from "../../api/assistant";
import type { ArtifactDescriptor, AssistantPartEvent } from "./artifacts/types";

// ── Message model ──────────────────────────────────────────────────────────

export type UiPart =
  | { type: "text"; text: string }
  // No result → renders as "Running tool" while the message streams
  | {
      type: "tool-call";
      toolCallId: string;
      toolName: string;
      argsText: string;
      result?: string;
      isError?: boolean;
    }
  // data-artifact parts render via the registered ArtifactInlineCard renderer
  | { type: "data-artifact"; id: string; data: ArtifactDescriptor };

export interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: UiPart[];
  /** Assistant still streaming */
  streaming?: boolean;
}

const newId = (() => {
  let n = 0;
  return () => `m${Date.now().toString(36)}-${n++}`;
})();

/** Welcome-screen suggestion chips (rendered by the thread's ThreadSuggestions). */
const WELCOME_SUGGESTIONS = [
  { title: "Sales this week vs last week", prompt: "Sales this week vs last week" },
  { title: "Orders in Dhaka over ৳2,000 this month", prompt: "Orders in Dhaka over ৳2,000 this month" },
  { title: "Export last 30 days of orders as a report", prompt: "Export last 30 days of orders as a report" },
  { title: "Which products are running low on stock?", prompt: "Which products are running low on stock?" },
];

/** Pretty-print a tool result preview for the tool-call row — parses JSON
 * when possible so it renders indented rather than one long unindented line. */
const formatResultPreview = (preview: string, truncated?: boolean): string => {
  let text = preview;
  try {
    text = JSON.stringify(JSON.parse(preview), null, 2);
  } catch {
    // not JSON — show as-is
  }
  return truncated ? `${text}\n…(truncated)` : text;
};

/** Stored session messages → UI messages (tool messages become tool-call parts). */
const mapStoredMessages = (messages: StoredMessage[]): UiMessage[] => {
  const out: UiMessage[] = [];
  for (const m of messages) {
    if (m.role === "user") {
      out.push({ id: newId(), role: "user", content: [{ type: "text", text: m.content }] });
    } else if (m.role === "assistant") {
      const content: UiPart[] = [{ type: "text", text: m.content }];
      // Artifact parts arrive after the text, in order
      for (const part of m.parts ?? []) {
        content.push({ type: "data-artifact", id: part.id, data: storedPartToDescriptor(part) });
      }
      out.push({ id: newId(), role: "assistant", content });
    } else if (m.role === "tool" && m.name) {
      // History collapses tool activity to name-only; render as used-tool rows
      out.push({
        id: newId(),
        role: "assistant",
        content: [
          {
            type: "tool-call",
            toolCallId: newId(),
            toolName: m.name,
            argsText: "{}",
            result: "Done",
          },
        ],
      });
    }
  }
  return out;
};

const storedPartToDescriptor = (part: import("./artifacts/types").StoredPart): ArtifactDescriptor => {
  if (part.kind === "doc") {
    return { id: part.id, kind: "doc", title: part.title, payload: { markdown: part.markdown } };
  }
  if (part.kind === "sheet") {
    return {
      id: part.id,
      kind: "sheet",
      title: part.title,
      payload: { columns: part.columns, rows: part.rows, totalRows: part.totalRows },
    };
  }
  if (part.kind === "file") {
    return {
      id: part.id,
      kind: "file",
      title: part.title,
      payload: {
        downloadPath: part.downloadPath,
        fileName: part.fileName,
        format: part.format,
        rows: part.rows,
        bytes: part.bytes,
        expiresAt: part.expiresAt,
      },
    };
  }
  return { id: part.id, kind: "chart", title: part.title, payload: part.chart };
};

// ── Hook ───────────────────────────────────────────────────────────────────

export interface UseAssistantRuntimeOptions {
  /** Notify the parent of the active session (sidebar highlight) */
  onSessionIdChange?: (sessionId: string | undefined) => void;
  /** Notify the parent to refresh its session list (after each answer) */
  onSessionsRefresh?: () => void;
  /** Surface stream errors as toasts */
  onError?: (message: string) => void;
}

export const useAssistantRuntime = ({
  onSessionIdChange,
  onSessionsRefresh,
  onError,
}: UseAssistantRuntimeOptions = {}) => {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const sessionIdRef = useRef<string | undefined>(undefined);
  const abortRef = useRef<AbortController | null>(null);

  // One-shot UI context (e.g. composer-picked date range) attached to the
  // NEXT message only — cleared right after it's sent so it doesn't silently
  // reapply to a later, unrelated question.
  const pendingContextRef = useRef<Record<string, unknown> | undefined>(undefined);
  const [pendingContextLabel, setPendingContextLabel] = useState<string | null>(null);
  const setPendingContext = useCallback((context: Record<string, unknown> | undefined, label?: string) => {
    pendingContextRef.current = context;
    setPendingContextLabel(context ? (label ?? null) : null);
  }, []);

  // Server-driven follow-up chips for the latest answer — replace the static
  // welcome suggestions once a real conversation is underway.
  const [dynamicSuggestions, setDynamicSuggestions] = useState<string[]>([]);

  // Live artifacts indexed by partId → message id + descriptor id, so deltas
  // and completion can patch the right in-flight part.
  const partIndexRef = useRef<Map<string, { messageId: string; artifactId: string }>>(new Map());
  // Mirror of messages for reading inside callbacks without stale closures
  const messagesRef = useRef<UiMessage[]>(messages);
  messagesRef.current = messages;

  const patchAssistantMessage = useCallback(
    (messageId: string, patch: (msg: UiMessage) => UiMessage) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? patch(m) : m))
      );
    },
    []
  );

  const appendDelta = useCallback(
    (chunk: string) => {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (!last || last.role !== "assistant") return prev;
        const parts = [...last.content];
        const lastText = parts[parts.length - 1];
        if (lastText?.type === "text") {
          parts[parts.length - 1] = { type: "text", text: lastText.text + chunk };
        } else {
          parts.push({ type: "text", text: chunk });
        }
        return [...prev.slice(0, -1), { ...last, content: parts }];
      });
    },
    []
  );

  const handleToolStart = useCallback(
    (event: ToolStartEvent) => {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (!last || last.role !== "assistant") return prev;
        const toolPart: UiPart = {
          type: "tool-call",
          toolCallId: event.toolCallId,
          toolName: event.name,
          argsText: JSON.stringify(event.args ?? {}),
        };
        return [
          ...prev.slice(0, -1),
          { ...last, content: [...last.content, toolPart] },
        ];
      });
    },
    []
  );

  const handleToolEnd = useCallback(
    (event: ToolEndEvent) => {
      setMessages((prev) =>
        prev.map((m) => {
          if (m.role !== "assistant") return m;
          let changed = false;
          const content = m.content.map((part): UiPart => {
            if (part.type === "tool-call" && part.toolCallId === event.toolCallId && part.result === undefined) {
              changed = true;
              const fallback = event.ok ? `ok · ${event.durationMs}ms` : `failed after ${event.durationMs}ms`;
              return {
                ...part,
                isError: !event.ok,
                result: event.resultPreview !== undefined ? formatResultPreview(event.resultPreview, event.resultTruncated) : fallback,
              };
            }
            return part;
          });
          return changed ? { ...m, content } : m;
        })
      );
    },
    []
  );

  const handlePart = useCallback(
    (event: AssistantPartEvent) => {
      if (event.status === "start") {
        const last = messagesRef.current[messagesRef.current.length - 1];
        if (!last || last.role !== "assistant") return;
        const artifactId = `a-${event.partId}`;
        // Placeholder payloads — replaced by the done event's payload
        const placeholder = event.type === "doc"
          ? { markdown: "" }
          : event.type === "file"
            ? { downloadPath: "", fileName: event.title ?? "", format: "csv" as const }
            : { columns: [], rows: [] };
        const descriptor: ArtifactDescriptor = {
          id: artifactId,
          kind: event.type ?? "doc",
          title: event.title ?? "Artifact",
          payload: placeholder,
          streaming: true,
        };
        partIndexRef.current.set(event.partId, { messageId: last.id, artifactId });
        setMessages((prev) => {
          const target = prev[prev.length - 1];
          if (!target || target.id !== last.id) return prev;
          return [
            ...prev.slice(0, -1),
            {
              ...target,
              content: [
                ...target.content,
                { type: "data-artifact", id: artifactId, data: descriptor },
              ],
            },
          ];
        });
        return;
      }

      const indexed = partIndexRef.current.get(event.partId);
      if (!indexed) return;
      const { messageId, artifactId } = indexed;

      patchAssistantMessage(messageId, (msg) => ({
        ...msg,
        content: msg.content.map((part) => {
          if (part.type !== "data-artifact" || part.id !== artifactId) return part;
          const data = { ...part.data };
          if (event.status === "delta") {
            // Docs stream markdown chunks
            data.payload = {
              ...(data.payload as { markdown: string }),
              markdown:
                (data.payload as { markdown?: string }).markdown + (event.chunk ?? ""),
            };
          } else if (event.status === "done") {
            data.streaming = false;
            if (event.payload) data.payload = event.payload;
          }
          return { ...part, data };
        }),
      }));

      if (event.status === "done") partIndexRef.current.delete(event.partId);
    },
    [patchAssistantMessage]
  );

  /** Run one turn against an EXISTING user message text, appending a fresh
   * streaming assistant message. Shared by onNew (which also appends the
   * user bubble) and onReload (which reuses the user bubble already there). */
  const runTurn = useCallback(
    async (text: string) => {
      const assistantMessage: UiMessage = {
        id: newId(),
        role: "assistant",
        streaming: true,
        content: [{ type: "text", text: "" }],
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsRunning(true);
      setDynamicSuggestions([]);

      // One-shot: snapshot then clear, so a later unrelated question doesn't
      // silently inherit this turn's date range/filter.
      const context = pendingContextRef.current;
      pendingContextRef.current = undefined;
      setPendingContextLabel(null);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await askAssistant(text, sessionIdRef.current, {
          onMeta: (meta) => {
            sessionIdRef.current = meta.sessionId;
            onSessionIdChange?.(meta.sessionId);
          },
          // Backstop: the done event also carries the sessionId — keep the
          // session sticky even if the meta event is missed.
          onDone: (answer) => {
            if (answer?.sessionId && answer.sessionId !== sessionIdRef.current) {
              sessionIdRef.current = answer.sessionId;
              onSessionIdChange?.(answer.sessionId);
            }
          },
          onDelta: appendDelta,
          onToolStart: handleToolStart,
          onToolEnd: handleToolEnd,
          onPart: handlePart,
          onSuggestions: setDynamicSuggestions,
          onError: (error) => onError?.(error),
        }, controller.signal, context);
        onSessionsRefresh?.();
      } catch {
        // Stream aborted or failed — the trailing text part stays as-is
      } finally {
        partIndexRef.current.clear();
        setIsRunning(false);
        abortRef.current = null;
        setMessages((prev) =>
          prev.map((m) => (m.streaming ? { ...m, streaming: false } : m))
        );
      }
    },
    [appendDelta, handleToolEnd, handleToolStart, handlePart, onError, onSessionIdChange, onSessionsRefresh]
  );

  const onNew = useCallback(
    async (message: AppendMessage) => {
      const text = message.content
        .filter((c) => c.type === "text")
        .map((c) => (c as { text: string }).text)
        .join("\n")
        .trim();
      if (!text) return;

      const userMessage: UiMessage = {
        id: newId(),
        role: "user",
        content: [{ type: "text", text }],
      };
      setMessages((prev) => [...prev, userMessage]);
      await runTurn(text);
    },
    [runTurn]
  );

  /** Regenerate the answer to an existing user message — drops the stale
   * assistant reply(ies) after it and re-runs the same turn. */
  const onReload = useCallback(
    async (parentId: string | null) => {
      const current = messagesRef.current;
      const idx = parentId ? current.findIndex((m) => m.id === parentId) : -1;
      if (idx === -1) return;
      const target = current[idx];
      const text = target.content
        .filter((c): c is { type: "text"; text: string } => c.type === "text")
        .map((c) => c.text)
        .join("\n")
        .trim();
      if (!text) return;
      setMessages(current.slice(0, idx + 1));
      await runTurn(text);
    },
    [runTurn]
  );

  const onCancel = useCallback(async () => {
    abortRef.current?.abort();
  }, []);

  const runtime = useExternalStoreRuntime({
    messages,
    isRunning,
    suggestions:
      messages.length === 0
        ? WELCOME_SUGGESTIONS
        : dynamicSuggestions.map((s) => ({ title: s, prompt: s })),
    convertMessage: (m: UiMessage): ThreadMessageLike => ({
      id: m.id,
      role: m.role,
      content: m.content,
      // status is only valid on assistant messages
      ...(m.role === "assistant"
        ? m.streaming
          ? { status: { type: "running" as const } }
          : { status: { type: "complete" as const, reason: "stop" as const } }
        : {}),
    }),
    onNew,
    onReload,
    onCancel,
  });

  /** Load a stored session into the runtime (sidebar click). */
  const hydrateSession = useCallback(
    async (id: string) => {
      abortRef.current?.abort();
      const result = await getSession(id);
      if (result.success && result.data) {
        sessionIdRef.current = id;
        onSessionIdChange?.(id);
        setMessages(mapStoredMessages(result.data.messages));
      }
    },
    [onSessionIdChange]
  );

  /** Reset to an empty new chat. */
  const reset = useCallback(() => {
    abortRef.current?.abort();
    sessionIdRef.current = undefined;
    onSessionIdChange?.(undefined);
    setMessages([]);
  }, [onSessionIdChange]);

  return useMemo(
    () => ({
      runtime,
      messages,
      hydrateSession,
      reset,
      busy: isRunning,
      setPendingContext,
      pendingContextLabel,
    }),
    [runtime, messages, hydrateSession, reset, isRunning, setPendingContext, pendingContextLabel]
  );
};
