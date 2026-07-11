import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";
import { I18nProvider } from "./i18n/I18nContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Layout } from "./components/layout/Layout";
import { PageContainer } from "./components/layout/PageContainer";

// Auth pages — eager (entry points)
import { LoginPage } from "./routes/login";
import { RegisterPage } from "./routes/register";

// Protected pages — lazy loaded
const DashboardPage = lazy(() => import("./routes/dashboard").then((m) => ({ default: m.DashboardPage })));
const ContinentMapPage = lazy(() => import("./routes/continent-map").then((m) => ({ default: m.ContinentMapPage })));
const EncounterPage = lazy(() => import("./routes/encounter").then((m) => ({ default: m.EncounterPage })));
const TamePage = lazy(() => import("./routes/tame").then((m) => ({ default: m.TamePage })));
const CollectionDetailPage = lazy(() =>
  import("./routes/collection-detail").then((m) => ({ default: m.CollectionDetailPage })),
);
const WordDetailPage = lazy(() => import("./routes/word-detail").then((m) => ({ default: m.WordDetailPage })));
const PracticePage = lazy(() => import("./routes/practice").then((m) => ({ default: m.PracticePage })));
const ReviewPage = lazy(() => import("./routes/review").then((m) => ({ default: m.ReviewPage })));
const ProfilePage = lazy(() => import("./routes/profile").then((m) => ({ default: m.ProfilePage })));
const CollectionPage = lazy(() => import("./routes/collection").then((m) => ({ default: m.CollectionPage })));
const StorePage = lazy(() => import("./routes/store").then((m) => ({ default: m.StorePage })));
const AchievementsPage = lazy(() => import("./routes/achievements").then((m) => ({ default: m.AchievementsPage })));

// Dev/preview — G1 像素底座自查页 + tile 索引参照
const PixelPreviewPage = lazy(() => import("./routes/pixel-preview").then((m) => ({ default: m.PixelPreviewPage })));
// Dev/preview — 大陆地图视觉样张(Tiny Swords 手工构图)
const MapSamplePage = lazy(() => import("./routes/map-sample").then((m) => ({ default: m.MapSamplePage })));

// Catch-all — eager (small, always needed)
import { NotFoundPage } from "./routes/not-found";

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <span className="text-4xl animate-bounce">📖</span>
    </div>
  );
}

// 旧 /learn/phoneme/:id(v1 学习详情页)重定向到图鉴详情 —— 内容已被 S4 驯服仪式/图鉴吸收,
// 页面文件已删除;保留路由做重定向,避免旧书签/其他页面里遗留的 Link 失效。
function PhonemeDetailRedirect() {
  const { id } = useParams();
  return <Navigate to={`/collection/${id}`} replace />;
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

      {/* 地图视觉样张(dev,无需登录) */}
      <Route path="/map-sample" element={<Suspense fallback={<PageLoader />}><MapSamplePage /></Suspense>} />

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
        {/* 内容页套 PageContainer(居中列)。G3 起的游戏页(大陆地图/战斗/据点)
            不套,直接在 Layout 全屏区铺满。 */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<PageContainer><DashboardPage /></PageContainer>} />
        <Route path="/learn" element={<ContinentMapPage />} />
        <Route path="/learn/encounter/:phonemeId" element={<EncounterPage />} />
        <Route path="/learn/tame/:phonemeId" element={<TamePage />} />
        <Route path="/learn/phoneme/:id" element={<PhonemeDetailRedirect />} />
        <Route path="/learn/word/:id" element={<PageContainer><WordDetailPage /></PageContainer>} />
        <Route path="/practice" element={<PageContainer><PracticePage /></PageContainer>} />
        <Route path="/review" element={<PageContainer><ReviewPage /></PageContainer>} />
        <Route path="/profile" element={<PageContainer><ProfilePage /></PageContainer>} />
        <Route path="/collection" element={<PageContainer><CollectionPage /></PageContainer>} />
        <Route path="/collection/:phonemeId" element={<PageContainer><CollectionDetailPage /></PageContainer>} />
        <Route path="/store" element={<PageContainer><StorePage /></PageContainer>} />
        <Route path="/achievements" element={<PageContainer><AchievementsPage /></PageContainer>} />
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
