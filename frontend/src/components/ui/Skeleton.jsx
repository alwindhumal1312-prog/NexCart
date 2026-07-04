const Skeleton = ({ className = '', count = 1 }) => {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`skeleton rounded-lg ${className}`} />
      ))}
    </>
  );
};

export const ProductCardSkeleton = () => (
  <div className="card p-4 space-y-3">
    <Skeleton className="w-full h-48" />
    <Skeleton className="w-3/4 h-4" />
    <Skeleton className="w-1/2 h-4" />
    <Skeleton className="w-1/4 h-4" />
    <div className="flex gap-2">
      <Skeleton className="flex-1 h-9" />
      <Skeleton className="w-9 h-9" />
    </div>
  </div>
);

export const ProductDetailSkeleton = () => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <div className="space-y-3">
      <Skeleton className="w-full h-96" />
      <div className="flex gap-2">
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="w-20 h-20" />)}
      </div>
    </div>
    <div className="space-y-4">
      <Skeleton className="w-3/4 h-8" />
      <Skeleton className="w-1/2 h-6" />
      <Skeleton className="w-full h-24" />
      <Skeleton className="w-1/3 h-10" />
    </div>
  </div>
);

export default Skeleton;
