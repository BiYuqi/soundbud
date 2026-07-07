import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useT } from "../i18n/I18nContext";

export function RegisterPage() {
  const t = useT();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!username.trim()) {
      setError(t("register.usernameRequired"));
      return;
    }
    if (password.length < 6) {
      setError(t("register.passwordMin"));
      return;
    }

    setIsSubmitting(true);
    try {
      await register({ username: username.trim(), password, nickname: nickname.trim() || undefined });
      navigate("/learn");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "error" in err
          ? (err as { error: { message: string } }).error.message
          : t("register.failed");
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-fun-sky font-display">
            {t("register.title")}
          </h1>
          <p className="text-gray-500 mt-2 text-lg">{t("register.subtitle")}</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm space-y-5"
        >
          <div>
            <label
              htmlFor="reg-username"
              className="block text-sm font-bold text-gray-700 mb-1.5"
            >
              {t("register.usernameLabel")}
            </label>
            <input
              id="reg-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t("register.usernamePlaceholder")}
              autoComplete="username"
              className="w-full px-5 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 text-lg font-medium text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-4 focus:ring-sky-200 focus:border-sky-400 transition-all"
            />
          </div>

          <div>
            <label
              htmlFor="reg-nickname"
              className="block text-sm font-bold text-gray-700 mb-1.5"
            >
              {t("register.nicknameLabel")} <span className="text-gray-300 font-normal">({t("register.optional")})</span>
            </label>
            <input
              id="reg-nickname"
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder={t("register.nicknamePlaceholder")}
              className="w-full px-5 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 text-lg font-medium text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-4 focus:ring-sky-200 focus:border-sky-400 transition-all"
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="block text-sm font-bold text-gray-700 mb-1.5"
            >
              {t("register.passwordLabel")}
            </label>
            <input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("register.passwordPlaceholder")}
              autoComplete="new-password"
              className="w-full px-5 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 text-lg font-medium text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-4 focus:ring-sky-200 focus:border-sky-400 transition-all"
            />
            <p className="text-xs text-gray-400 mt-1.5 ml-1">
              {t("register.passwordHint")}
            </p>
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-red-500 text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-2xl bg-fun-sky text-white text-xl font-bold shadow-lg shadow-sky-200 hover:bg-sky-500 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isSubmitting ? t("auth.creatingAccount") : t("register.registerBtn")}
          </button>

          <p className="text-center text-gray-400 text-sm">
            {t("register.hasAccount")}{" "}
            <Link
              to="/login"
              className="text-fun-sky font-bold hover:underline"
            >
              {t("register.loginHere")}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
