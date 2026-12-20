export function RouteLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-6 text-center"
    >
      <p className="text-sm font-medium text-[#55657D]">Loading...</p>
    </div>
  );
}
