import { useState } from 'react';
import { StageIcon } from './StageIcon.jsx';

const formatSeconds = (ms) => `${(Math.max(0, ms) / 1000).toFixed(1)}s`;

const formatStep = (ms) => (ms < 1000 ? `${Math.round(ms)}ms` : formatSeconds(ms));

/**
 * "Thought for X.Xs", expandable into the stages that actually ran.
 *
 * The list is the backend's own trace, so a turn that never searched simply
 * has no search row.
 */
export function ThoughtTrace({ thoughtMs, trace }) {
  const [open, setOpen] = useState(false);

  if (thoughtMs == null) return null;

  const steps = trace?.length ?? 0;

  return (
    <div className={`thought ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        className="thought-toggle"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        <svg className="thought-caret" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
          <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>Thought for {formatSeconds(thoughtMs)}</span>
        {steps ? <span className="thought-count">{steps} steps</span> : null}
      </button>

      {open && steps ? (
        <ol className="thought-steps">
          {trace.map((step) => (
            <li className="thought-step" key={step.stage}>
              <StageIcon stage={step.stage} className="thought-step-icon" />
              <span className="thought-step-label">{step.label}</span>
              {step.detail ? <span className="thought-step-detail">{step.detail}</span> : null}
              <span className="thought-step-time">{formatStep(step.durationMs ?? 0)}</span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
