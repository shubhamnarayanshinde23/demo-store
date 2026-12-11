'use client';

import { useEffect, useState } from 'react';

export default function ShoppingBagLoader() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    // Keep the loader visible briefly on initial load/reload, then fade out smoothly
    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, 650);

    const removeTimer = setTimeout(() => {
      setVisible(false);
    }, 1050);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Baxi's Vastrawali"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-stone-950/95 backdrop-blur-md transition-opacity duration-400 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Animated Modern Shopping Bag Emblem */}
      <div className="relative flex items-center justify-center w-24 h-24">
        {/* Soft Ambient Glow Ring */}
        <span className="absolute inset-0 rounded-full bg-amber-500/20 animate-ping [animation-duration:1.8s]" />
        <span className="absolute inset-2 rounded-full border border-amber-400/30" />

        {/* Custom Modern Shopping Bag SVG */}
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative w-14 h-14 animate-bounce [animation-duration:1.4s]"
          aria-hidden="true"
        >
          {/* Bag Handle */}
          <path
            d="M23 23V19C23 14.0294 27.0294 10 32 10C36.9706 10 41 14.0294 41 19V23"
            stroke="#FBBF24"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Bag Body */}
          <path
            d="M14 23H50L53 51C53.2 52.8 51.8 54 50 54H14C12.2 54 10.8 52.8 11 51L14 23Z"
            fill="#1C1917"
            stroke="#F59E0B"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Handle Rivets */}
          <circle cx="23" cy="27" r="1.8" fill="#FBBF24" />
          <circle cx="41" cy="27" r="1.8" fill="#FBBF24" />

          {/* Monogram / Decorative Fold Line */}
          <path
            d="M25 38L32 33L39 38L32 45L25 38Z"
            stroke="#FDE68A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Brand Wordmark & Progress Bar */}
      <div className="mt-5 text-center space-y-2 px-4">
        <p className="font-serif text-xl sm:text-2xl font-bold tracking-wide text-white">
          Baxi&apos;s Vastrawali
        </p>
        <p className="text-[11px] uppercase tracking-[0.25em] text-amber-400/90">
          Curating Your Collection
        </p>

        {/* Sleek Animated Shimmer Bar */}
        <div className="w-40 h-1 mx-auto mt-3 rounded-full bg-stone-800 overflow-hidden">
          <div className="h-full w-full bg-gradient-to-r from-amber-600 via-amber-300 to-amber-600 animate-pulse" />
        </div>
      </div>
    </div>
  );
}