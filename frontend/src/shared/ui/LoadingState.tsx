export function LoadingState() {
  return (
    <div className="loading-state" aria-busy="true" role="status">
      <span className="sr-only">Загрузка плана…</span>
      <div className="skeleton skeleton-heading" />
      <div className="skeleton-stats">
        <div className="skeleton" />
        <div className="skeleton" />
        <div className="skeleton" />
      </div>
      <div className="skeleton skeleton-body" />
    </div>
  );
}
