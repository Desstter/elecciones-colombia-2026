export function CardSkeleton({ h = 120 }: { h?: number }) {
  return (
    <div
      className="card animate-pulse bg-panel/50"
      style={{ height: h }}
      aria-hidden
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-4">
      <CardSkeleton h={260} />
      <CardSkeleton h={96} />
      <CardSkeleton h={320} />
      <CardSkeleton h={260} />
    </div>
  );
}
