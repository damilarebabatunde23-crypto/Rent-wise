import React from 'react';

export default function BrandLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-[#42B4F5] via-[#6C5CE7] to-[#5B4CE6] flex items-center justify-center shadow-md shadow-[#6C5CE7]/25">
        <svg viewBox="0 0 28 28" className="w-5 h-5 text-white" fill="none">
          <path
            d="M5 13.5L14 6L23 13.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8 12.5V21.5H13.5V16.5H17.5V21.5H20V12.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <span className="text-[19px] font-extrabold tracking-tight text-[#111827]">
            Rent<span className="text-[#6C5CE7]">Wise</span>
          </span>
        </div>
      )}
    </div>
  );
}
