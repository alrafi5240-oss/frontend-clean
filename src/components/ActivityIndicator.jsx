import { StageIcon } from './StageIcon.jsx';

/**
 * The live reasoning line.
 *
 * It renders exactly what the backend last sent on the `activity` channel —
 * no client-side rotation, no invented labels. The `key` is the stage id, so
 * a new stage remounts the row and replays the fade, while a detail-only
 * update swaps the text in place without restarting the animation.
 */
export function ActivityIndicator({ activity, visible }) {
  if (!activity || !visible) return null;

  return (
    <div className="activity" role="status" aria-live="polite">
      <span className="activity-orb" aria-hidden="true" />
      <span className="activity-row" key={activity.stage}>
        <StageIcon stage={activity.stage} className="activity-glyph" />
        <span className="activity-label">{activity.label}</span>
        {activity.detail ? <span className="activity-detail">{activity.detail}</span> : null}
      </span>
    </div>
  );
}
