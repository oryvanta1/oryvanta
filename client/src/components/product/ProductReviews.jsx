import React, { useState } from 'react';
import { BadgeCheck, Star, ThumbsUp } from 'lucide-react';

const RATING_BREAKDOWN = [
  { stars: 5, percent: 78 },
  { stars: 4, percent: 15 },
  { stars: 3, percent: 5 },
  { stars: 2, percent: 1 },
  { stars: 1, percent: 1 },
];

export default function ProductReviews({ productRating, totalReviews, initialReviews }) {
  const [reviews, setReviews] = useState(initialReviews || []);
  const [helpfulVotedIds, setHelpfulVotedIds] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [newRating, setNewRating] = useState(5);

  const toggleHelpful = (id) => {
    setHelpfulVotedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!authorName.trim() || !reviewComment.trim()) return;

    const created = {
      id: `rev-${Date.now()}`,
      author: authorName.trim(),
      location: 'Verified Customer',
      rating: newRating,
      date: 'Just now',
      verified: true,
      title: reviewTitle.trim() || 'Great purchase on ORYVANTA',
      comment: reviewComment.trim(),
      helpful: 0,
    };

    setReviews((prev) => [created, ...prev]);
    setAuthorName('');
    setReviewTitle('');
    setReviewComment('');
    setNewRating(5);
    setShowForm(false);
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Summary Column */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 lg:col-span-4">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-4xl font-extrabold text-[#0B1A33]">
            {productRating}
          </span>
          <span className="text-sm font-medium text-slate-500">out of 5</span>
        </div>

        <div className="mt-2 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-4 w-4 ${
                star <= Math.round(productRating)
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-slate-300'
              }`}
            />
          ))}
          <span className="ml-2 text-xs text-slate-500">{totalReviews} verified ratings</span>
        </div>

        <div className="mt-5 space-y-2.5">
          {RATING_BREAKDOWN.map((row) => (
            <div key={row.stars} className="flex items-center gap-2.5 text-xs">
              <span className="w-10 shrink-0 font-medium text-slate-700">{row.stars} star</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-amber-400"
                  style={{ width: `${row.percent}%` }}
                />
              </div>
              <span className="w-9 text-right text-slate-500">{row.percent}%</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="mt-6 w-full rounded-xl bg-[#0B1A33] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
        >
          {showForm ? 'Cancel Review' : 'Write a Customer Review'}
        </button>
      </div>

      {/* Review List & Form Column */}
      <div className="space-y-4 lg:col-span-8">
        {showForm && (
          <form
            onSubmit={handleSubmitReview}
            className="rounded-2xl border border-blue-200 bg-blue-50/40 p-5 space-y-3"
          >
            <h3 className="font-display text-sm font-bold text-[#0B1A33]">
              Share Your Product Experience
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your name (e.g. Sadiq A.)"
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-blue-600 focus:outline-none"
              />
              <select
                value={newRating}
                onChange={(e) => setNewRating(Number(e.target.value))}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium focus:border-blue-600 focus:outline-none"
              >
                <option value={5}>5 Stars — Excellent</option>
                <option value={4}>4 Stars — Very Good</option>
                <option value={3}>3 Stars — Average</option>
                <option value={2}>2 Stars — Fair</option>
                <option value={1}>1 Star — Poor</option>
              </select>
            </div>
            <input
              type="text"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Headline (optional)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-blue-600 focus:outline-none"
            />
            <textarea
              rows={3}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="What did you like or dislike about quality, delivery, or packaging?"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B1A33]"
            >
              Submit Review
            </button>
          </form>
        )}

        {reviews.map((review) => {
          const voted = helpfulVotedIds.includes(review.id);
          return (
            <div
              key={review.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#0B1A33]">{review.author}</span>
                  {review.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      <BadgeCheck className="h-3 w-3" />
                      Verified Purchase
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400">
                  {review.location} • {review.date}
                </span>
              </div>

              <div className="mt-2 flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-3.5 w-3.5 ${
                        star <= review.rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-slate-800">{review.title}</span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-slate-600">{review.comment}</p>

              <button
                type="button"
                onClick={() => toggleHelpful(review.id)}
                className={`mt-3 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  voted
                    ? 'border-blue-300 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <ThumbsUp className="h-3 w-3" />
                Helpful ({review.helpful + (voted ? 1 : 0)})
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
