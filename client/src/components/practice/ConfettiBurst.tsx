import { useMemo } from "react";

const COLORS = [
  "#f97316", "#facc15", "#22c55e", "#38bdf8",
  "#f472b6", "#a78bfa", "#ef4444", "#fb923c",
  "#4ade80", "#fbbf24", "#c084fc", "#60a5fa",
  "#ff6b6b", "#ffd93d", "#6bcb77", "#4d96ff",
];

const SHAPES = ["50%", "50%", "3px", "2px", "50%"];

interface ConfettiBurstProps {
  trigger: number;
}

export function ConfettiBurst({ trigger }: ConfettiBurstProps) {
  const particles = useMemo(() => {
    if (trigger <= 0) return [];
    return Array.from({ length: 80 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 80 + (Math.random() - 0.5) * 0.2;
      const distance = 120 + Math.random() * 280;
      return {
        id: `${trigger}-${i}`,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance - 40,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: 8 + Math.random() * 16,
        rotation: Math.random() * 900 - 450,
        delay: Math.random() * 0.12,
        duration: 1.2 + Math.random() * 0.8,
        borderRadius: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      };
    });
  }, [trigger]);

  if (particles.length === 0) return null;

  return (
    <>
      {/* Flash overlay */}
      <div
        key={`flash-${trigger}`}
        className="absolute inset-0 pointer-events-none z-20 rounded-3xl"
        style={{
          background: "radial-gradient(circle, rgba(255,255,255,0.6) 0%, transparent 70%)",
          animation: `confetti-flash 0.4s ease-out both`,
        }}
        aria-hidden="true"
      />
      {/* Particles */}
      <div className="absolute inset-0 pointer-events-none z-10" aria-hidden="true">
        {particles.map((p) => (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: "50%",
              top: "45%",
              width: p.size,
              height: p.size * (Math.random() > 0.5 ? 1 : 0.5),
              backgroundColor: p.color,
              borderRadius: p.borderRadius,
              boxShadow: `0 0 6px ${p.color}`,
              animation: `confetti-fly ${p.duration}s cubic-bezier(0, 0.7, 0.3, 1) ${p.delay}s both`,
              "--tx": `${p.x}px`,
              "--ty": `${p.y}px`,
              "--rot": `${p.rotation}deg`,
            } as React.CSSProperties}
          />
        ))}
      </div>
    </>
  );
}
