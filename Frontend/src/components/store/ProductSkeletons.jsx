// Grey boxes shown while products are loading.
const ProductSkeletons = ({ count }) =>
  Array.from({ length: count }).map((_, i) => (
    <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-sand/60 bg-white">
      <div className="aspect-square bg-sand/40" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-1/3 rounded bg-sand/60" />
        <div className="h-4 w-4/5 rounded bg-sand/60" />
        <div className="h-4 w-1/2 rounded bg-sand/60" />
      </div>
    </div>
  ));

export default ProductSkeletons;
