import React from 'react';
import { Link } from 'react-router-dom';

export default function BrandLogo({ dark = false, showTagline = false }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B1A33] to-[#1D4ED8] shadow-sm ring-1 ring-blue-500/20 transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <path
            d="M18 4L30 11V25L18 32L6 25V11L18 4Z"
            stroke="white"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="18" r="5.5" stroke="#93C5FD" strokeWidth="2.2" />
          <path
            d="M18 12.5V8M18 28V23.5"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display text-xl font-extrabold tracking-tight ${
            dark ? 'text-white' : 'text-[#0B1A33]'
          }`}
        >
          ORY<span className="text-blue-600">VANTA</span>
        </span>
        {showTagline && (
          <span
            className={`mt-0.5 text-[10px] font-medium tracking-wide ${
              dark ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            Shop More. Live Better.
          </span>
        )}
      </div>
    </Link>
  );
}
