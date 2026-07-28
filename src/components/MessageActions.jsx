import { useCallback, useEffect, useRef, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE || '';

const ICONS = {
  copy: 'M9 9V5h10v10h-4M5 9h10v10H5V9z',
  check: 'M5 13l4 4L19 7',
  share: 'M12 16V4M8 8l4-4 4 4M5 14v5a1 1 0 001 1h12a1 1 0 001-1v-5',
  speak: 'M11 5L6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13',
  stop: 'M7 7h10v10H7z',
  up: 'M7 20V10l5-7 1 1v5h5.5a1.5 1.5 0 011.5 1.7l-1.2 7A2 2 0 0116.8 20H7zM7 10H4v10h3',
  down: 'M17 4v10l-5 7-1-1v-5H5.5A1.5 1.5 0 014 13.3l1.2-7A2 2 0 017.2 4H17zM17 14h3V4h-3',
};

function Glyph({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

/** Copy · share · read aloud · rate — available once the answer is finished. */
export function MessageActions({ messageId, text }) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [vote, setVote] = useState(null);
  const utteranceRef = useRef(null);

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => () => {
    if (canSpeak) window.speechSynthesis.cancel();
  }, [canSpeak]);

  const flash = useCallback((setter) => {
    setter(true);
    setTimeout(() => setter(false), 1600);
  }, []);

  const copy = useCallback(async () => {
    await writeToClipboard(text);
    flash(setCopied);
  }, [text, flash]);

  const share = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return; // user dismissed the sheet
      }
    }
    await writeToClipboard(text);
    flash(setShared);
  }, [text, flash]);

  const speak = useCallback(() => {
    if (!canSpeak) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(stripMarkdown(text));
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }, [canSpeak, speaking, text]);

  const rate = useCallback(
    (value) => {
      const next = vote === value ? null : value;
      setVote(next);
      if (!next) return;
      fetch(`${API_BASE}/api/feedback`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messageId, vote: next }),
      }).catch(() => {});
    },
    [messageId, vote],
  );

  return (
    <div className="actions">
      <button type="button" className="action" onClick={copy} title="Copy" aria-label="Copy response">
        <Glyph name={copied ? 'check' : 'copy'} />
        {copied ? <span className="action-text">Copied</span> : null}
      </button>

      <button type="button" className="action" onClick={share} title="Share" aria-label="Share response">
        <Glyph name="share" />
        {shared ? <span className="action-text">Copied to clipboard</span> : null}
      </button>

      {canSpeak ? (
        <button
          type="button"
          className={`action ${speaking ? 'is-active' : ''}`}
          onClick={speak}
          title={speaking ? 'Stop' : 'Read aloud'}
          aria-label={speaking ? 'Stop reading' : 'Read response aloud'}
        >
          <Glyph name={speaking ? 'stop' : 'speak'} />
        </button>
      ) : null}

      <span className="action-divider" aria-hidden="true" />

      <button
        type="button"
        className={`action ${vote === 'up' ? 'is-active' : ''}`}
        onClick={() => rate('up')}
        title="Good response"
        aria-label="Good response"
        aria-pressed={vote === 'up'}
      >
        <Glyph name="up" />
      </button>
      <button
        type="button"
        className={`action ${vote === 'down' ? 'is-active' : ''}`}
        onClick={() => rate('down')}
        title="Bad response"
        aria-label="Bad response"
        aria-pressed={vote === 'down'}
      >
        <Glyph name="down" />
      </button>
    </div>
  );
}

async function writeToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Clipboard API needs a secure context; fall back to a hidden textarea.
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
    } finally {
      document.body.removeChild(area);
    }
  }
}

function stripMarkdown(text) {
  return text
    .replace(/```[\s\S]*?```/g, ' code block ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/\|/g, ' ')
    .replace(/\n{2,}/g, '. ');
}
