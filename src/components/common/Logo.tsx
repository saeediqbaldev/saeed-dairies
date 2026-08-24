'use client';

import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
  textColor?: string;
}

export function Logo({
  className = '',
  size = 36,
  showText = false,
  textColor,
}: LogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* Modern Minimal Vector Icon: Geometric Cow Silhouette + Leaf + Milk Drop */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform hover:scale-105"
      >
        <defs>
          <linearGradient id="sdGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0B8D74" />
            <stop offset="100%" stopColor="#044E40" />
          </linearGradient>
          <linearGradient id="sdSkyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
        </defs>

        {/* Rounded Modern Badge Container */}
        <rect width="48" height="48" rx="14" fill="url(#sdGradient)" />

        {/* Outer Minimal Eco-Leaf Arc */}
        <path
          d="M38 12C38 12 36 24 24 24C12 24 10 36 10 36C10 36 22 36 28 30C34 24 38 12 38 12Z"
          fill="white"
          fillOpacity="0.15"
        />

        {/* Stylized Modern Milk Drop */}
        <path
          d="M24 13C24 13 16 23.5 16 29C16 33.4183 19.5817 37 24 37C28.4183 37 32 33.4183 32 29C32 23.5 24 13 24 13Z"
          fill="white"
        />

        {/* Inner Sky Blue Vibrant Core Drop */}
        <path
          d="M24 22C24 22 19 28.5 19 31.5C19 34.2614 21.2386 36.5 24 36.5C26.7614 36.5 29 34.2614 29 31.5C29 28.5 24 22 24 22Z"
          fill="url(#sdSkyGrad)"
        />

        {/* Subtle Light Reflection Dot */}
        <circle cx="22" cy="27" r="1.5" fill="white" fillOpacity="0.8" />
      </svg>

      {showText && (
        <div className="hidden xs:flex flex-col leading-none">
          <span
            className="font-black tracking-tight text-sm sm:text-base"
            style={{ color: textColor || 'inherit' }}
          >
            Saeed <span className="text-[#0B8D74] dark:text-[#34D399]">Dairies</span>
          </span>
          <span className="text-[9px] sm:text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5">
            Smart Farm OS
          </span>
        </div>
      )}
    </div>
  );
}
