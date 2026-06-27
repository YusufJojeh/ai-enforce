import { API_BASE_URL, IS_API_CONFIGURED } from "@/config/env";
import { getDecision } from "./decisionApi";

export interface ExplanationStreamEvent {
  text: string;
  at: string;
}

export interface ExplanationStreamHandlers {
  onMessage: (event: ExplanationStreamEvent) => void;
  onComplete: () => void;
  onError: (error: Error) => void;
}

export function getExplanationStreamPath(decisionId: string) {
  return `/decisions/${encodeURIComponent(decisionId)}/explanation/stream`;
}

export function streamDecisionExplanation(
  decisionId: string,
  handlers: ExplanationStreamHandlers,
): () => void {
  if (!IS_API_CONFIGURED) {
    return startMockStream(decisionId, handlers);
  }

  const eventSource = new EventSource(`${API_BASE_URL}${getExplanationStreamPath(decisionId)}`);

  const handlePayload = (event: MessageEvent<string>) => {
    handlers.onMessage(parseStreamEvent(event.data));
  };

  eventSource.onmessage = handlePayload;
  eventSource.addEventListener("step", handlePayload as EventListener);
  eventSource.addEventListener("complete", () => {
    eventSource.close();
    handlers.onComplete();
  });
  eventSource.onerror = () => {
    eventSource.close();
    handlers.onError(new Error("The explanation stream disconnected."));
  };

  return () => eventSource.close();
}

function parseStreamEvent(data: string): ExplanationStreamEvent {
  try {
    const parsed = JSON.parse(data) as Partial<ExplanationStreamEvent> & {
      message?: string;
    };
    return {
      text: parsed.text ?? parsed.message ?? data,
      at: parsed.at ?? new Date().toISOString(),
    };
  } catch {
    return { text: data, at: new Date().toISOString() };
  }
}

function startMockStream(decisionId: string, handlers: ExplanationStreamHandlers) {
  let cancelled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  void getDecision(decisionId)
    .then((decision) => {
      let index = 0;
      const emitNext = () => {
        if (cancelled) return;
        if (index >= decision.explanation.length) {
          handlers.onComplete();
          return;
        }
        handlers.onMessage({
          text: decision.explanation[index],
          at: new Date().toISOString(),
        });
        index += 1;
        timer = setTimeout(emitNext, 550);
      };
      emitNext();
    })
    .catch((error: unknown) => {
      handlers.onError(error instanceof Error ? error : new Error("Unable to start stream."));
    });

  return () => {
    cancelled = true;
    if (timer) clearTimeout(timer);
  };
}
