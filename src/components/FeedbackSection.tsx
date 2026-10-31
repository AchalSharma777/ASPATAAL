import { useEffect, useState } from 'react';
import { MessageSquare, Star, Send, Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { navigate } from '@/lib/router';
import type { FacilityFeedbackWithAuthor } from '@/lib/types';

interface FeedbackSectionProps {
  facilityId: string;
}

export function FeedbackSection({ facilityId }: FeedbackSectionProps) {
  const { user, profile } = useAuth();
  const [feedback, setFeedback] = useState<FacilityFeedbackWithAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFeedback = async () => {
    setLoading(true);
    const { data, error: queryError } = await supabase
      .from('facility_feedback')
      .select('*, author:profiles!facility_feedback_patient_id_fkey(full_name)')
      .eq('facility_id', facilityId)
      .order('created_at', { ascending: false });

    if (queryError) {
      setLoadError(queryError.message);
      setLoading(false);
      return;
    }

    if (data) {
      const mapped = data.map((f: typeof data[number]) => ({
        ...f,
        author_name: (f.author as { full_name: string })?.full_name ?? 'Anonymous',
      }));
      setFeedback(mapped as unknown as FacilityFeedbackWithAuthor[]);
    }
    setLoadError(null);
    setLoading(false);
  };

  useEffect(() => {
    loadFeedback();
  }, [facilityId]);

  const handleSubmit = async () => {
    if (!user || submitting) return;
    setSubmitting(true);
    setError(null);

    const { error: err } = await supabase
      .from('facility_feedback')
      .insert({
        facility_id: facilityId,
        patient_id: user.id,
        rating,
        comment: comment.trim(),
      });

    if (err) {
      setError(err.message);
      setSubmitting(false);
      return;
    }

    setComment('');
    setRating(5);
    setShowForm(false);
    setSubmitting(false);
    await loadFeedback();
  };

  const avgRating = feedback.length > 0
    ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
    : null;

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 transition-colors duration-300">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-amber-500 dark:text-amber-400">
            <MessageSquare size={20} />
          </div>
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white">Patient Reviews</h2>
            {avgRating && (
              <div className="flex items-center gap-2 mt-0.5">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={12}
                      className={i < Math.round(Number(avgRating)) ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'}
                    />
                  ))}
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">{avgRating} · {feedback.length} review{feedback.length !== 1 ? 's' : ''}</span>
              </div>
            )}
          </div>
        </div>
        {user && profile?.role === 'patient' && !showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 text-sm font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
          >
            <Send size={14} /> Write a Review
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-amber-50/50 dark:bg-amber-900/10 rounded-xl p-5 mb-6 animate-scale-in">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Your Rating</label>
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Rate ${i + 1} out of 5`}
                  aria-pressed={rating === i + 1}
                  onMouseEnter={() => setHoverRating(i + 1)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(i + 1)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    size={28}
                    className={(hoverRating || rating) > i ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Your Review (optional)</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Share your experience at this facility..."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 dark:focus:ring-amber-900/30 outline-none text-sm resize-none transition-colors"
            />
          </div>
          {error && (
            <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-4 py-2.5 rounded-xl mb-3">
              <AlertCircle size={16} /> {error}
            </div>
          )}
          <div className="flex gap-3">
            <button
              onClick={() => setShowForm(false)}
              className="px-5 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-medium text-sm hover:border-gray-300 dark:hover:border-gray-600 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold py-2.5 rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </div>
      )}

      {!user && (
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 text-center mb-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            <button onClick={() => navigate({ name: 'auth', mode: 'signin' })} className="text-amber-600 dark:text-amber-400 font-medium hover:underline">
              Sign in
            </button>{' '}
            to leave a review
          </p>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-gray-400">Loading reviews...</div>
      ) : loadError ? (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400" role="alert">
          <span>{loadError}</span>
          <button onClick={loadFeedback} className="font-semibold underline">Retry</button>
        </div>
      ) : feedback.length === 0 ? (
        <div className="text-center py-8">
          <MessageSquare size={32} className="mx-auto text-gray-200 dark:text-gray-700 mb-3" />
          <p className="text-gray-400 dark:text-gray-500">No reviews yet. Be the first to share your experience!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {feedback.map((f, idx) => (
            <div
              key={f.id}
              className="border-b border-gray-50 dark:border-gray-800 last:border-0 pb-4 last:pb-0 animate-fade-in-up"
              style={{ animationDelay: `${idx * 50}ms`, animationFillMode: 'backwards' }}
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-100 to-yellow-200 dark:from-amber-900/40 dark:to-yellow-900/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 font-semibold text-sm">
                  {f.author_name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">{f.author_name}</span>
                      <span className="text-xs text-gray-400 dark:text-gray-500 ml-2">
                        {new Date(f.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          className={i < f.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'}
                        />
                      ))}
                    </div>
                  </div>
                  {f.comment && (
                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mt-1">{f.comment}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
