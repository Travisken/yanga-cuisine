export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="mx-auto max-w-6xl space-y-6">
      <div className="h-10 w-64 animate-pulse rounded-sm bg-alt" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-md bg-surface" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-md bg-surface" />
    </div>
  );
}
