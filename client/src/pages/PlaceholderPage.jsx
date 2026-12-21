import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';

export default function PlaceholderPage({ title, phaseHint, description }) {
  const location = useLocation();

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
        <Layers className="h-7 w-7" />
      </div>
      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
        {phaseHint || 'Scheduled in Upcoming Phase'}
      </span>
      <h1 className="mt-4 font-display text-3xl font-extrabold text-[#0B1A33]">{title}</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
        {description ||
          `The "${location.pathname}" route is wired into the ORYVANTA router and will be fully built out in its dedicated development phase.`}
      </p>
      <Link
        to="/"
        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#0B1A33] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Homepage
      </Link>
    </main>
  );
}
