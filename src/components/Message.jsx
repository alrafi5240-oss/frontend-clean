import { ActivityIndicator } from './ActivityIndicator.jsx';
import { Markdown } from './Markdown.jsx';
import { MessageActions } from './MessageActions.jsx';
import { ThoughtTrace } from './ThoughtTrace.jsx';

export function Message({ message }) {
  if (message.role === 'user') {
    return (
      <article className="turn turn-user">
        <div className="bubble">{message.content}</div>
      </article>
    );
  }

  const isStreaming = message.status === 'streaming';
  const isPending = message.status === 'pending';
  const isFinished = message.status === 'done' || message.status === 'stopped';
  const hasText = Boolean(message.content);
  const showingActivity = Boolean(message.activity && message.activityVisible);
  // Between the last stage and the first token there is nothing to show, so
  // hold a cursor there rather than letting the turn collapse to empty.
  const showPlaceholder = (isPending || isStreaming) && !hasText && !showingActivity;

  return (
    <article className="turn turn-assistant">
      <div className="avatar" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M12 3l2.2 5.6L20 10.8l-5.8 2.2L12 19l-2.2-6L4 10.8l5.8-2.2L12 3z" strokeLinejoin="round" />
        </svg>
      </div>

      <div className="turn-body">
        <ActivityIndicator activity={message.activity} visible={message.activityVisible} />

        {isFinished && message.thoughtMs != null ? (
          <ThoughtTrace thoughtMs={message.thoughtMs} trace={message.trace} />
        ) : null}

        {hasText ? (
          <div className="prose">
            <Markdown text={message.content} />
            {isStreaming ? <span className="cursor" aria-hidden="true" /> : null}
          </div>
        ) : null}

        {showPlaceholder ? (
          <div className="prose">
            <span className="cursor" aria-hidden="true" />
          </div>
        ) : null}

        {message.status === 'stopped' ? <p className="notice">Stopped.</p> : null}

        {message.status === 'error' ? (
          <p className="notice notice-error">{message.error}</p>
        ) : null}

        {isFinished && hasText ? (
          <MessageActions messageId={message.id} text={message.content} />
        ) : null}
      </div>
    </article>
  );
}
