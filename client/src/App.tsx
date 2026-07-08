import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { I18nProvider } from "./i18n/I18nContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Layout } from "./components/layout/Layout";

// Auth pages — eager (entry points)
import { LoginPage } from "./routes/login";
import { RegisterPage } from "./routes/register";

// Protected pages — lazy loaded
const DashboardPage = lazy(() => import("./routes/dashboard").then((m) => ({ default: m.DashboardPage })));
const LearningMapPage = lazy(() => import("./routes/learning-map").then((m) => ({ default: m.LearningMapPage })));
const PhonemeDetailPage = lazy(() => import("./routes/phoneme-detail").then((m) => ({ default: m.PhonemeDetailPage })));
const WordDetailPage = lazy(() => import("./routes/word-detail").then((m) => ({ default: m.WordDetailPage })));
const PracticePage = lazy(() => import("./routes/practice").then((m) => ({ default: m.PracticePage })));
const ReviewPage = lazy(() => import("./routes/review").then((m) => ({ default: m.ReviewPage })));
const ProfilePage = lazy(() => import("./routes/profile").then((m) => ({ default: m.ProfilePage })));
const CollectionPage = lazy(() => import("./routes/collection").then((m) => ({ default: m.CollectionPage })));
const StorePage = lazy(() => import("./routes/store").then((m) => ({ default: m.StorePage })));
const AchievementsPage = lazy(() => import("./routes/achievements").then((m) => ({ default: m.AchievementsPage })));

// Dev/preview — G1 像素底座自查页 + tile 索引参照
const PixelPreviewPage = lazy(() => import("./routes/pixel-preview").then((m) => ({ default: m.PixelPreviewPage })));

// Catch-all — eager (small, always needed)
import { NotFoundPage } from "./routes/not-found";

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <span className="text-4xl animate-bounce">📖</span>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Auth pages — full screen, no Layout */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* G1 像素底座预览(dev,无需登录) */}
      <Route path="/pixel-preview" element={<Suspense fallback={<PageLoader />}><PixelPreviewPage /></Suspense>} />

      {/* Protected pages — wrapped in Layout + Suspense */}
      <Route
        element={
          <ProtectedRoute>
            <Suspense fallback={<PageLoader />}>
              <Layout />
            </Suspense>
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/learn" element={<LearningMapPage />} />
        <Route path="/learn/phoneme/:id" element={<PhonemeDetailPage />} />
        <Route path="/learn/word/:id" element={<WordDetailPage />} />
        <Route path="/practice" element={<PracticePage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/collection" element={<CollectionPage />} />
        <Route path="/store" element={<StorePage />} />
        <Route path="/achievements" element={<AchievementsPage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <I18nProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </I18nProvider>
    </BrowserRouter>
  );
}
