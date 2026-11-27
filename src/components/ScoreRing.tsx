import { getScoreTier } from "../utils/formatters";

interface ScoreRingProps {
  score: number;
  size?: number;
}

export function ScoreRing({ score, size = 64 }: ScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const strokeWidth = size >= 72 ? 7 : 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const tier = getScoreTier(clamped);

  return (
    <div
      className={`score-ring score-ring--${tier}`}
      style={{ width: size, height: size }}
      aria-label={`Match score ${Math.round(clamped)} percent`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          className="score-ring__track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          className="score-ring__progress"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="none"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="score-ring__label">{Math.round(clamped)}%</span>
    </div>
  );
}
