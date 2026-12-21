import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { HERO_SLIDES } from '../../data/mockMarketplaceData';

export default function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[activeSlide];

  const handlePrev = () => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Main Editorial Hero Banner */}
        <div
          className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${slide.accent} text-white shadow-lg lg:col-span-8`}
        >
          <div className="grid min-h-[360px] grid-cols-1 items-center gap-6 p-7 sm:min-h-[410px] sm:grid-cols-12 sm:p-10">
            <div className="relative z-10 sm:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200 backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5 text-blue-300" />
                {slide.badge}
              </span>

              <h1 className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
                {slide.title}
              </h1>

              <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-200 sm:text-base">
                {slide.subtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to={slide.ctaPrimaryHref || '/categories'}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-[#0B1A33] shadow-sm transition-all hover:bg-blue-50 sm:text-sm"
                >
                  {slide.ctaPrimary}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#flash-sales"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-xs font-semibold text-white backdrop-blur-xs transition-all hover:bg-white/20 sm:text-sm"
                >
                  {slide.ctaSecondary}
                </a>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-center sm:col-span-5">
              <div className="relative aspect-square w-full max-w-[260px] overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-2 shadow-2xl backdrop-blur-xs">
                <img
                  src={slide.image}
                  alt={slide.imageAlt}
                  className="h-full w-full rounded-xl object-cover"
                />
              </div>
            </div>
          </div>

          {/* Carousel Controls */}
          <div className="absolute bottom-4 left-7 right-7 z-10 flex items-center justify-between sm:left-10 sm:right-10">
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeSlide ? 'w-7 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Side Promotional Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-xs transition-all hover:border-blue-200 hover:shadow-md">
            <div>
              <div className="inline-flex items-center gap-2 rounded-lg bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-800">
                <Truck className="h-3.5 w-3.5" />
                Lagos • Abuja • Port Harcourt
              </div>
              <h2 className="mt-3 font-display text-lg font-bold text-[#0B1A33]">
                Express 24–48hr Delivery
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Real-time tracking across Nigeria plus tracked international shipping for global orders.
              </p>
            </div>
            <Link
              to="/orders/track"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline"
            >
              Track a shipment <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-3xl bg-[#0B1A33] p-6 text-white shadow-sm">
            <div>
              <div className="inline-flex items-center gap-2 rounded-lg bg-blue-600/30 px-2.5 py-1 text-xs font-semibold text-blue-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                Seller Marketplace
              </div>
              <h2 className="mt-3 font-display text-lg font-bold text-white">
                Launch Your Store on ORYVANTA
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Reach thousands of verified buyers with automated payouts via Paystack &amp; Flutterwave.
              </p>
            </div>
            <Link
              to="/seller/register"
              className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
            >
              Register as a Seller <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
