import { useEffect, useRef, useState } from 'react';

const MAX_HEIGHT = 200;

export function Composer({ onSend, onStop, isStreaming }) {
  const [value, setValue] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    const node = textareaRef.current;
    if (!node) return;
    node.style.height = 'auto';
    node.style.height = `${Math.min(node.scrollHeight, MAX_HEIGHT)}px`;
  }, [value]);

  useEffect(() => {
    if (!isStreaming) textareaRef.current?.focus();
  }, [isStreaming]);

  const submit = (event) => {
    event?.preventDefault();
    if (isStreaming || !value.trim()) return;
    onSend(value);
    setValue('');
  };

  const onKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      submit(event);
    }
  };

  return (
    <form className="composer" onSubmit={submit}>
      <div className="composer-shell">
        <textarea
          ref={textareaRef}
          className="composer-input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask anything"
          rows={1}
          aria-label="Message"
        />

        {isStreaming ? (
          <button type="button" className="send is-stop" onClick={onStop} aria-label="Stop generating">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />
            </svg>
          </button>
        ) : (
          <button type="submit" className="send" disabled={!value.trim()} aria-label="Send message">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
          </button>
        )}
      </div>
      <p className="composer-hint">
        Enter to send · Shift + Enter for a new line
      </p>
    </form>
  );
}
