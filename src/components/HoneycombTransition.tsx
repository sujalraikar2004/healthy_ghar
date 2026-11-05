import React from 'react';
import { motion } from 'motion/react';

interface HoneycombTransitionProps {
  isTransitioning: boolean;
  direction?: 'next' | 'prev';
  accentColor?: string;
  glowColor?: string;
}

/**
 * HoneycombTransition
 * High-precision, pharmaceutical molecular lattice overlay.
 * Sweeps cleanly across the banner during slide changes with subtle hexagon geometry.
 */
export const HoneycombTransition: React.FC<HoneycombTransitionProps> = ({
  isTransitioning,
  direction = 'next',
  accentColor = '#005c55',
  glowColor = 'rgba(156, 242, 232, 0.4)'
}) => {
  if (!isTransitioning) return null;

  // Grid configuration: 5 rows x 12 columns for sleek balanced density
  const rows = 5;
  const cols = 12;
  const R = 42; // radius of hexagon
  const dx = R * 1.732; // horizontal distance
  const dy = R * 1.5;   // vertical distance

  // Pointy-topped hexagon points relative to (0,0)
  const points = [
    `${(R * 0.866).toFixed(1)},${(R * 0.5).toFixed(1)}`,
    `0,${R.toFixed(1)}`,
    `${(-R * 0.866).toFixed(1)},${(R * 0.5).toFixed(1)}`,
    `${(-R * 0.866).toFixed(1)},${(-R * 0.5).toFixed(1)}`,
    `0,${(-R).toFixed(1)}`,
    `${(R * 0.866).toFixed(1)},${(-R * 0.5).toFixed(1)}`
  ].join(' ');

  const hexCells = [];
  for (let r = 0; r < rows; r++) {
    const isOdd = r % 2 === 1;
    const xOffset = isOdd ? dx / 2 : 0;
    const yPos = r * dy + 45;

    for (let c = 0; c < cols; c++) {
      const xPos = c * dx + xOffset + 45;

      // Stagger delay based on transition direction: wave sweeps across
      const normalizedCol = direction === 'next' ? c : (cols - 1 - c);
      const delay = (normalizedCol / cols) * 0.22 + (r / rows) * 0.08;

      hexCells.push({
        id: `${r}-${c}`,
        x: xPos,
        y: yPos,
        delay,
        isOdd
      });
    }
  }

  return (
    <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden rounded-3xl backdrop-blur-[2px]">
      <svg
        className="w-full h-full"
        viewBox="0 0 1000 460"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="honeycombTealGrad" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#9cf2e8" stopOpacity="0.85" />
            <stop offset="45%" stopColor={accentColor} stopOpacity="0.75" />
            <stop offset="100%" stopColor="#00201d" stopOpacity="0.85" />
          </radialGradient>
          <filter id="honeycombGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {hexCells.map(cell => (
          <motion.g
            key={cell.id}
            transform={`translate(${cell.x}, ${cell.y})`}
            initial={{ scale: 0, opacity: 0, rotate: -15 }}
            animate={{
              scale: [0, 1.08, 0],
              opacity: [0, 0.92, 0],
              rotate: [-15, 0, 10]
            }}
            transition={{
              duration: 0.55,
              delay: cell.delay,
              ease: 'easeInOut',
              times: [0, 0.45, 1]
            }}
          >
            {/* Hexagon Body */}
            <polygon
              points={points}
              fill="url(#honeycombTealGrad)"
              stroke="#9cf2e8"
              strokeWidth="1.2"
              strokeLinejoin="round"
              filter="url(#honeycombGlow)"
            />

            {/* Micro Molecular Core */}
            <circle
              cx="0"
              cy="0"
              r="2.5"
              fill="#ffffff"
              opacity="0.9"
            />

            {/* Inner Molecular Ring */}
            <polygon
              points={points}
              transform="scale(0.55)"
              fill="none"
              stroke="#ffffff"
              strokeWidth="0.8"
              strokeDasharray="2 2"
              opacity="0.5"
            />
          </motion.g>
        ))}
      </svg>
    </div>
  );
};
