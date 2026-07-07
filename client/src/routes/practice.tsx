export function PracticePage() {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-primary-600">Practice</h1>
      <p className="text-gray-500 text-lg">
        Choose a practice mode to sharpen your skills!
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {["Listen & Match", "Spell It", "Minimal Pairs", "Record & Compare"].map(
          (mode) => (
            <button
              key={mode}
              className="bg-white rounded-2xl border border-gray-200 p-6 text-left hover:border-primary-300 hover:shadow-md transition-all"
            >
              <span className="text-2xl">🎯</span>
              <h3 className="text-lg font-bold mt-2">{mode}</h3>
              <p className="text-sm text-gray-400 mt-1">Coming soon</p>
            </button>
          )
        )}
      </div>
    </div>
  );
}
