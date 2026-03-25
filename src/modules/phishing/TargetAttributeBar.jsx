export function TargetAttributeBar({ label, value, color = 'hacker-cyan' }) {
  const pct = Math.min(100, Math.max(0, value));
  const hue = pct >= 70 ? 'red' : pct >= 40 ? 'cyan' : 'green';
  const bgClass = hue === 'red' ? 'bg-hacker-red' : hue === 'cyan' ? 'bg-hacker-cyan' : 'bg-hacker-green';

  return (
    <div className="text-xs">
      <div className="flex justify-between mb-0.5">
        <span className="text-gray-500">{label}</span>
        <span className="text-gray-400 font-mono">{Math.round(pct)}</span>
      </div>
      <div className="h-1.5 bg-hacker-bg rounded overflow-hidden">
        <div
          className={`h-full ${bgClass} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
