import React, { useRef, useCallback, useEffect } from 'react';

interface BorderGlowProps {
  children: React.ReactNode;
  className?: string;
  edgeSensitivity?: number;
  glowColor?: string;
  backgroundColor?: string;
  borderRadius?: number;
  glowRadius?: number;
  glowIntensity?: number;
  coneSpread?: number;
  animated?: boolean;
  colors?: string[];
  fillOpacity?: number;
  style?: React.CSSProperties;
}

export default function BorderGlow({
  children,
  className = '',
  backgroundColor = 'var(--bg-card)',
  borderRadius = 20,
  style = {},
}: BorderGlowProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={cardRef}
      className={`relative group rounded-[20px] transition-all border border-[var(--border-subtle)] hover:border-[var(--green)]/40 overflow-hidden shadow-card ${className}`}
      style={{
        backgroundColor,
        borderRadius: `${borderRadius}px`,
        ...style,
      }}
    >
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--green)]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      {children}
    </div>
  );
}
