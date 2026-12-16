/**
 * The dev-only failure panel. Rendered only when VITE_DEV_PANEL=1.
 *
 * It is how the team demos a failure state without breaking a real environment — the
 * prototype earned this and it is kept.
 */
import { SCENARIOS, type ScenarioState } from './scenarios'

export function ScenarioPanel({
  state,
  onChange,
  adapter,
}: {
  state: ScenarioState
  onChange: (next: ScenarioState) => void
  adapter: string
}) {
  return (
    <aside
      className="card"
      style={{ position: 'fixed', right: 16, bottom: 16, width: 300, zIndex: 500, boxShadow: '0 8px 32px rgba(0,0,0,.14)' }}
      aria-label="Failure scenarios, for development"
    >
      <div className="spread" style={{ marginBottom: 12 }}>
        <b>Failure scenarios</b>
        <span className="dim mono" style={{ fontSize: 11 }}>
          {adapter}
        </span>
      </div>
      {SCENARIOS.map((s) => (
        <label key={s.key} className="row" style={{ padding: '6px 0', gap: 10, flexWrap: 'nowrap' }}>
          <input
            type="checkbox"
            checked={!!state[s.key]}
            onChange={(e) => onChange({ ...state, [s.key]: e.target.checked })}
            style={{ width: 20, height: 20, flex: 'none', accentColor: 'var(--primary)' }}
          />
          <span style={{ fontSize: 13, lineHeight: '18px' }}>{s.label}</span>
        </label>
      ))}
    </aside>
  )
}
