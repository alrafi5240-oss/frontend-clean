import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Composer } from './components/Composer.jsx';
import { Message } from './components/Message.jsx';
import { useChat } from './hooks/useChat.js';

const API_BASE = import.meta.env.VITE_API_BASE || '';

const SUGGESTIONS = [
  'What are the support response times per plan?',
  'When should a conversation be escalated to a human?',
  'Summarise the response principles in three bullets.',
  'Draft a reply to a customer asking for a refund.',
];

export function App() {
  const { messages, isStreaming, send, stop, reset } = useChat();
  const [engine, setEngine] = useState(null);

  const scrollRef = useRef(null);
  const pinnedRef = useRef(true);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE}/api/health`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!cancelled && data) setEngine(data.engine);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Follow the stream only while the reader is already at the bottom, so
  // scrolling up to re-read something is never yanked back.
  const onScroll = useCallback(() => {
    const node = scrollRef.current;
    if (!node) return;
    pinnedRef.current = node.scrollHeight - node.scrollTop - node.clientHeight < 80;
  }, []);

  useLayoutEffect(() => {
    const node = scrollRef.current;
    if (node && pinnedRef.current) node.scrollTop = node.scrollHeight;
  }, [messages]);

  const startNew = () => {
    reset();
    pinnedRef.current = true;
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">CX Assistant</span>
          {engine ? (
            <span className={`engine engine-${engine}`}>
              {engine === 'claude' ? 'Claude' : 'Offline engine'}
            </span>
          ) : null}
        </div>
        <button type="button" className="ghost-button" onClick={startNew} disabled={isEmpty && !isStreaming}>
          New chat
        </button>
      </header>

      <main className="scroll" ref={scrollRef} onScroll={onScroll}>
        <div className="thread">
          {isEmpty ? (
            <section className="welcome">
              <h1 className="welcome-title">How can I help?</h1>
              <p className="welcome-subtitle">
                Every step of the reasoning below an answer is reported by the backend as it happens.
              </p>
              <div className="suggestions">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    type="button"
                    className="suggestion"
                    key={suggestion}
                    onClick={() => send(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </section>
          ) : (
            messages.map((message) => <Message message={message} key={message.id} />)
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <Composer onSend={send} onStop={stop} isStreaming={isStreaming} />
        </div>
      </footer>
    </div>
  );
}
