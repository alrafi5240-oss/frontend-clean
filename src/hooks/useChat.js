import { useCallback, useEffect, useRef, useState } from 'react';
import { readEventStream } from '../lib/sse.js';

const API_BASE = import.meta.env.VITE_API_BASE || '';

/** Stages that must never re-open the activity indicator. */
const TERMINAL_STAGES = new Set(['streaming', 'complete']);

let idCounter = 0;
const nextId = () => `m${Date.now().toString(36)}${(idCounter += 1)}`;

/**
 * Owns the conversation and the live stream.
 *
 * Text arrives from the backend in chunks of wildly varying size. Rendering
 * them raw looks like a stuttering teleprinter, so incoming text lands in a
 * buffer that is drained on every animation frame at a rate proportional to
 * how much is waiting. Output stays smooth and never falls behind the model.
 */
export function useChat() {
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);

  const abortRef = useRef(null);
  const bufferRef = useRef('');
  const frameRef = useRef(0);
  const activeIdRef = useRef(null);
  const finishRef = useRef(null);

  const patch = useCallback((id, updater) => {
    setMessages((current) =>
      current.map((message) =>
        message.id === id
          ? { ...message, ...(typeof updater === 'function' ? updater(message) : updater) }
          : message,
      ),
    );
  }, []);

  const stopPump = useCallback(() => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
  }, []);

  const pump = useCallback(() => {
    frameRef.current = requestAnimationFrame(() => {
      const id = activeIdRef.current;
      if (!id) return;

      const pending = bufferRef.current;

      if (pending.length) {
        // Drain proportionally: small buffers trickle, large ones catch up fast.
        const take = Math.max(2, Math.ceil(pending.length / 5));
        const chunk = pending.slice(0, take);
        bufferRef.current = pending.slice(take);
        patch(id, (message) => ({
          content: message.content + chunk,
          status: 'streaming',
          activityVisible: false,
        }));
      }

      if (!bufferRef.current.length && finishRef.current) {
        const finish = finishRef.current;
        finishRef.current = null;
        activeIdRef.current = null;
        stopPump();
        patch(id, finish);
        setIsStreaming(false);
        return;
      }

      pump();
    });
  }, [patch, stopPump]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;

    const id = activeIdRef.current;
    stopPump();

    if (id) {
      // Flush whatever already arrived so nothing is silently dropped.
      const remainder = bufferRef.current;
      bufferRef.current = '';
      activeIdRef.current = null;
      finishRef.current = null;
      patch(id, (message) => ({
        content: message.content + remainder,
        status: message.content || remainder ? 'stopped' : 'error',
        error: message.content || remainder ? null : 'Stopped before any response arrived.',
        activityVisible: false,
      }));
    }

    setIsStreaming(false);
  }, [patch, stopPump]);

  const send = useCallback(
    async (text) => {
      const prompt = text.trim();
      if (!prompt || activeIdRef.current) return;

      const userMessage = { id: nextId(), role: 'user', content: prompt };
      const assistantId = nextId();
      const assistantMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        status: 'pending',
        activity: null,
        activityVisible: true,
        trace: [],
        thoughtMs: null,
        model: null,
        error: null,
      };

      const history = messages
        .filter((message) => message.role === 'user' || message.content)
        .map((message) => ({ role: message.role, content: message.content }));

      setMessages((current) => [...current, userMessage, assistantMessage]);
      setIsStreaming(true);

      bufferRef.current = '';
      finishRef.current = null;
      activeIdRef.current = assistantId;

      const controller = new AbortController();
      abortRef.current = controller;
      pump();

      try {
        const response = await fetch(`${API_BASE}/api/chat`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ message: prompt, history }),
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          const detail = await response.json().catch(() => ({}));
          throw new Error(detail.error || `Request failed (${response.status})`);
        }

        for await (const { event, data } of readEventStream(response, controller.signal)) {
          if (controller.signal.aborted) break;

          if (event === 'activity') {
            patch(assistantId, (message) => ({
              activity: data,
              activityVisible: TERMINAL_STAGES.has(data.stage)
                ? false
                : data.update
                  ? message.activityVisible
                  : true,
              trace: upsertTrace(message.trace, data),
            }));
          } else if (event === 'delta') {
            bufferRef.current += data.text;
          } else if (event === 'done') {
            finishRef.current = {
              status: 'done',
              activity: null,
              activityVisible: false,
              trace: data.trace ?? [],
              thoughtMs: data.thoughtMs,
              totalMs: data.totalMs,
              model: data.model,
            };
          } else if (event === 'error') {
            finishRef.current = {
              status: 'error',
              activity: null,
              activityVisible: false,
              error: data.message,
            };
          }
        }

        // Stream ended without a done/error frame (server or network dropped).
        if (!finishRef.current && activeIdRef.current === assistantId) {
          finishRef.current = {
            status: 'error',
            activity: null,
            activityVisible: false,
            error: 'The connection closed before the response finished.',
          };
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
        finishRef.current = {
          status: 'error',
          activity: null,
          activityVisible: false,
          error: error.message,
        };
      } finally {
        abortRef.current = null;
      }
    },
    [messages, patch, pump],
  );

  const reset = useCallback(() => {
    stop();
    setMessages([]);
  }, [stop]);

  useEffect(() => () => {
    abortRef.current?.abort();
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
  }, []);

  return { messages, isStreaming, send, stop, reset };
}

function upsertTrace(trace, activity) {
  const existing = trace.findIndex((entry) => entry.stage === activity.stage);
  if (existing === -1) return [...trace, activity];
  const next = trace.slice();
  next[existing] = { ...next[existing], ...activity };
  return next;
}
