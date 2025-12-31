import { useMemo } from 'react';

interface RiskScoreGaugeProps {
  score: number;
  label?: string;
}

export default function RiskScoreGauge({ score, label }: RiskScoreGaugeProps) {
  const { color, riskLevel } = useMemo(() => {
    if (score >= 70) return { color: 'hsl(0, 84%, 60%)', riskLevel: 'High' };
    if (score >= 40) return { color: 'hsl(45, 93%, 47%)', riskLevel: 'Moderate' };
    return { color: 'hsl(142, 71%, 45%)', riskLevel: 'Low' };
  }, [score]);

  // Calculate the angle for the needle (180 degrees total arc)
  const needleAngle = (score / 100) * 180 - 90;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-28">
        {/* Background arc */}
        <svg viewBox="0 0 200 110" className="w-full h-full">
          {/* Gradient arc segments */}
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(142, 71%, 45%)" />
              <stop offset="40%" stopColor="hsl(45, 93%, 47%)" />
              <stop offset="100%" stopColor="hsl(0, 84%, 60%)" />
            </linearGradient>
          </defs>
          
          {/* Background track */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="hsl(var(--muted))"
            strokeWidth="16"
            strokeLinecap="round"
          />
          
          {/* Colored arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="url(#gaugeGradient)"
            strokeWidth="16"
            strokeLinecap="round"
          />
          
          {/* Tick marks */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const angle = (tick / 100) * 180 - 90;
            const radians = (angle * Math.PI) / 180;
            const innerRadius = 68;
            const outerRadius = 76;
            const cx = 100;
            const cy = 100;
            const x1 = cx + innerRadius * Math.cos(radians);
            const y1 = cy + innerRadius * Math.sin(radians);
            const x2 = cx + outerRadius * Math.cos(radians);
            const y2 = cy + outerRadius * Math.sin(radians);
            
            return (
              <line
                key={tick}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="hsl(var(--background))"
                strokeWidth="2"
              />
            );
          })}
          
          {/* Needle */}
          <g transform={`rotate(${needleAngle}, 100, 100)`}>
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="35"
              stroke="hsl(var(--foreground))"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle
              cx="100"
              cy="100"
              r="6"
              fill="hsl(var(--foreground))"
            />
          </g>
        </svg>
        
        {/* Score display */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center">
          <span 
            className="text-3xl font-bold font-display"
            style={{ color }}
          >
            {score}
          </span>
        </div>
      </div>
      
      {/* Risk level label */}
      <div 
        className="mt-2 px-3 py-1 rounded-full text-sm font-medium"
        style={{ 
          backgroundColor: `${color}20`,
          color 
        }}
      >
        {riskLevel}
      </div>
      
      {label && (
        <p className="text-xs text-muted-foreground mt-1">{label}</p>
      )}
    </div>
  );
}
