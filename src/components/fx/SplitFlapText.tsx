import React, { useEffect, useMemo, useRef, useState } from 'react';

const DEFAULT_WORDS = ['SNAKE CLUB', 'TELEGRAM PRO', 'DISPATCH LIVE'];

const CHARSETS = {
  alpha: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  alphanumeric: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
  numeric: '0123456789'
};

const resolveCharset = (charset: string) => {
  if ((CHARSETS as any)[charset]) return (CHARSETS as any)[charset];
  return typeof charset === 'string' && charset.length > 0 ? charset : CHARSETS.alphanumeric;
};

const normalizePhrase = (phrase: string, width: number) => {
  const safe = String(phrase ?? '');
  return safe.padEnd(width, ' ').slice(0, width);
};

const sampleChar = (charset: string) => charset.charAt(Math.floor(Math.random() * charset.length)) || ' ';

interface SplitFlapTextProps {
  words?: string[];
  text?: string;
  fontSize?: number;
  className?: string;
}

export default function SplitFlapText({
  words = ['SNAKE CLUB VIP', 'AUTOMAÇÃO LIVE', 'TELEGRAM FUNIS'],
  text,
  fontSize = 20,
  className = '',
}: SplitFlapTextProps) {
  const sourceWords = Array.isArray(words) && words.length > 0 ? words : DEFAULT_WORDS;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (text) return;
    const interval = setInterval(() => {
      setIndex(prev => (prev + 1) % sourceWords.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [sourceWords.length, text]);

  const currentWord = text || sourceWords[index];

  return (
    <div className={`inline-flex items-center gap-1 font-mono font-bold tracking-wider ${className}`} style={{ fontSize: `${fontSize}px` }}>
      {currentWord.split('').map((char, i) => (
        <span
          key={i}
          className="inline-flex items-center justify-center w-[1.1em] h-[1.35em] bg-[var(--bg-card-inner)] border border-[var(--border-subtle)] rounded-md text-[var(--green)] shadow-xs transition-transform duration-150"
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </div>
  );
}
