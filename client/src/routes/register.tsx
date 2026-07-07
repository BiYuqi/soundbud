import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!nickname.trim()) {
      setError("Please enter a nickname!");
      return;
    }
    if (password.length < 6) {
      setError("Password needs at least 6 characters!");
      return;
    }

    setIsSubmitting(true);
    try {
      await register({ nickname: nickname.trim(), password });
      navigate("/learn");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "error" in err
          ? (err as { error: { message: string } }).error.message
          : "Registration failed. Please try again.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🌟</div>
          <h1 className="text-3xl font-bold text-fun-sky font-display">
            Join PhonoKids
          </h1>
          <p className="text-gray-500 mt-2 text-lg">
            Let's learn English sounds together! 🎵
          </p>
        </div>

        {/* Form card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm space-y-5"
        >
          {/* Nickname */}
          <div>
            <label
              htmlFor="reg-nickname"
              className="block text-sm font-bold text-gray-700 mb-1.5"
            >
              👤 Pick a nickname
            </label>
            <input
              id="reg-nickname"
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g. SuperLearner"
              autoComplete="username"
              className="w-full px-5 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 text-lg font-medium text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-4 focus:ring-sky-200 focus:border-sky-400 transition-all"
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="reg-password"
              className="block text-sm font-bold text-gray-700 mb-1.5"
            >
              🔒 Create a password
            </label>
            <input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              autoComplete="new-password"
              className="w-full px-5 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 text-lg font-medium text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-4 focus:ring-sky-200 focus:border-sky-400 transition-all"
            />
            <p className="text-xs text-gray-400 mt-1.5 ml-1">
              🛡️ We'll keep your learning progress safe!
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-red-500 text-center">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-2xl bg-fun-sky text-white text-xl font-bold shadow-lg shadow-sky-200 hover:bg-sky-500 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isSubmitting ? "Creating account…" : "Start Learning! 🎉"}
          </button>

          {/* Login link */}
          <p className="text-center text-gray-400 text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-fun-sky font-bold hover:underline"
            >
              Login here!
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
