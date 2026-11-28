import React from 'react';

interface LogoProps {
  className?: string;
  collapsed?: boolean;
  inverted?: boolean;
}

export function Logo({ className = '', collapsed = false, inverted = false }: LogoProps) {
  const primaryColor = inverted ? '#F2F4F1' : '#344B3C';
  const accentColor = '#B87957';
  const subtitleColor = inverted ? '#A5B6A7' : '#746B60';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Artisan inspired emblem: leaf + geometric craft symbol */}
      <svg
        width="34"
        height="34"
        viewBox="0 0 34 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        <rect width="34" height="34" rx="8" fill={inverted ? '#344B3C' : '#EAF0EB'} />
        <path
          d="M17 7C12.5817 7 9 10.5817 9 15C9 20.5 17 26 17 26C17 26 25 20.5 25 15C25 10.5817 21.4183 7 17 7Z"
          stroke={accentColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="17" cy="15" r="3.5" fill={primaryColor} />
      </svg>

      {!collapsed && (
        <div className="flex flex-col">
          <span
            className="text-lg font-semibold tracking-wide font-sans leading-tight"
            style={{ color: primaryColor }}
          >
            CRAFTORA
          </span>
          <span
            className="text-[10px] tracking-widest font-medium uppercase leading-tight"
            style={{ color: subtitleColor }}
          >
            Operations & Admin
          </span>
        </div>
      )}
    </div>
  );
}
