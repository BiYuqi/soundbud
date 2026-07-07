import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!nickname.trim() || !password.trim()) {
      setError("Please fill in both fields!");
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ nickname: nickname.trim(), password });
      navigate("/learn");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "error" in err
          ? (err as { error: { message: string } }).error.message
          : "Login failed. Please try again.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🔤</div>
          <h1 className="text-3xl font-bold text-primary-600 font-display">
            PhonoKids
          </h1>
          <p className="text-gray-500 mt-2 text-lg">
            Welcome back! Ready to learn? 🎉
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
              htmlFor="login-nickname"
              className="block text-sm font-bold text-gray-700 mb-1.5"
            >
              👤 Nickname
            </label>
            <input
              id="login-nickname"
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Your nickname"
              autoComplete="username"
              className="w-full px-5 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 text-lg font-medium text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-400 transition-all"
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-bold text-gray-700 mb-1.5"
            >
              🔒 Password
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              autoComplete="current-password"
              className="w-full px-5 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 text-lg font-medium text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-400 transition-all"
            />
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
            className="w-full py-4 rounded-2xl bg-primary-500 text-white text-xl font-bold shadow-lg shadow-primary-200 hover:bg-primary-600 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isSubmitting ? "Logging in…" : "Login 🚀"}
          </button>

          {/* Register link */}
          <p className="text-center text-gray-400 text-sm">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-primary-500 font-bold hover:underline"
            >
              Sign up here!
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
