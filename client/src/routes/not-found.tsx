import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <span className="text-8xl">🔍</span>
      <h1 className="text-4xl font-bold text-primary-600 mt-6">Oops!</h1>
      <p className="text-gray-500 text-lg mt-2">
        This page doesn't exist. Let's go back home!
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 bg-primary-500 text-white px-6 py-3 rounded-xl text-lg font-semibold hover:bg-primary-600 transition-colors"
      >
        🏠 Back to Home
      </Link>
    </div>
  );
}
