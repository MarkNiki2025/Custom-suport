// Simple full-width loading placeholder for pages and Suspense fallbacks
export function PageLoader() {
  return (
    <div className="flex justify-center p-8 text-sm text-muted-foreground">
      Завантаження…
    </div>
  );
}
