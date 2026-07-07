export function LearningMapPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-primary-600">Learning Map</h1>
      <p className="text-gray-500 text-lg">
        Explore all 44 English phonemes! Tap a card to start learning.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {/* Placeholder cards — will be replaced with real data */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 text-center">
          <span className="text-3xl">🔤</span>
          <p className="text-sm text-gray-400 mt-1">Coming soon</p>
        </div>
      </div>
    </div>
  );
}
