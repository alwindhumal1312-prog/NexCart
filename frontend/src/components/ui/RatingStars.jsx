import { Star } from 'lucide-react';

const RatingStars = ({ rating = 0, max = 5, size = 14, showValue = false, count }) => {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: max }, (_, i) => {
        const filled = i < Math.floor(rating);
        const half = !filled && i < rating;
        return (
          <Star
            key={i}
            size={size}
            className={filled ? 'text-brand fill-brand' : half ? 'text-brand fill-brand/50' : 'text-gray-600 fill-gray-600'}
          />
        );
      })}
      {showValue && (
        <span className="text-sm text-gray-400 ml-1">
          {rating.toFixed(1)}
          {count !== undefined && <span className="text-gray-500"> ({count})</span>}
        </span>
      )}
    </div>
  );
};

export default RatingStars;
