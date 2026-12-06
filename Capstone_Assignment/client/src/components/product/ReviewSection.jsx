import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Star, Trash2, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { productService } from '../../services/productService';
import { formatDate, extractErrorMessage } from '../../utils/formatters';

const ReviewSection = ({ productId, reviews, onReviewsChanged }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 3) {
      toast.error('Please write at least 3 characters in your review.');
      return;
    }

    setSubmitting(true);
    try {
      await productService.submitReview(productId, { rating, comment: comment.trim() });
      toast.success('Review submitted!');
      setComment('');
      onReviewsChanged();
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId) => {
    try {
      await productService.deleteReview(reviewId);
      toast.success('Review deleted');
      onReviewsChanged();
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  };

  return (
    <section className="mt-12 pt-10 border-t border-stone-200">
      <div className="flex items-center gap-2 mb-6">
        <MessageSquare className="w-5 h-5 text-brand-600" />
        <h2 className="text-xl font-bold text-stone-900">
          Customer Reviews ({reviews.length})
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
            <h3 className="font-semibold text-stone-900 mb-3">Write a Review</h3>
            {isAuthenticated ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1.5">
                    Your Rating
                  </label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <motion.button
                        key={star}
                        type="button"
                        whileTap={{ scale: 1.3 }}
                        onClick={() => setRating(star)}
                        className="p-1 focus:outline-none"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`w-6 h-6 transition ${
                            star <= rating
                              ? 'text-yellow-500 fill-yellow-400'
                              : 'text-stone-300'
                          }`}
                        />
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1.5">
                    Comment
                  </label>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience with this product..."
                    required
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 disabled:opacity-50 transition"
                >
                  {submitting ? 'Saving...' : 'Submit Review'}
                </button>
              </form>
            ) : (
              <p className="text-sm text-stone-500">
                <Link to="/login" className="text-brand-700 font-semibold hover:underline">
                  Sign in
                </Link>{' '}
                to share a review for this product.
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-500">
              No reviews yet. Be the first to review this product!
            </div>
          ) : (
            reviews.map((rev) => {
              const canDelete = isAdmin || (user && rev.userId?._id === user._id);
              return (
                <motion.div
                  key={rev._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-stone-900 text-sm">
                        {rev.userId?.name || 'Customer'}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= rev.rating
                                  ? 'text-yellow-500 fill-yellow-400'
                                  : 'text-stone-200'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-stone-400">
                          {formatDate(rev.createdAt)}
                        </span>
                      </div>
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(rev._id)}
                        className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg transition"
                        title="Delete review"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-stone-600 mt-3 leading-relaxed">{rev.comment}</p>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};

export default ReviewSection;
