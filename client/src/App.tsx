import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";
import { I18nProvider } from "./i18n/I18nContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Layout } from "./components/layout/Layout";
import { PageContainer } from "./components/layout/PageContainer";
import { BackToIslandButton } from "./components/layout/BackToIslandButton";

// Auth pages — eager (entry points)
import { LoginPage } from "./routes/login";
import { RegisterPage } from "./routes/register";

// Protected pages — lazy loaded
const BasePage = lazy(() => import("./routes/base").then((m) => ({ default: m.BasePage })));
const ContinentMapPage = lazy(() => import("./routes/continent-map").then((m) => ({ default: m.ContinentMapPage })));
const EncounterPage = lazy(() => import("./routes/encounter").then((m) => ({ default: m.EncounterPage })));
const TamePage = lazy(() => import("./routes/tame").then((m) => ({ default: m.TamePage })));
const CollectionDetailPage = lazy(() =>
  import("./routes/collection-detail").then((m) => ({ default: m.CollectionDetailPage })),
);
const WordDetailPage = lazy(() => import("./routes/word-detail").then((m) => ({ default: m.WordDetailPage })));
const ProfilePage = lazy(() => import("./routes/profile").then((m) => ({ default: m.ProfilePage })));
const CollectionPage = lazy(() => import("./routes/collection").then((m) => ({ default: m.CollectionPage })));
const SettingsPage = lazy(() => import("./routes/settings").then((m) => ({ default: m.SettingsPage })));
// S14 海盗湾:训练场 /review 整页改造,全屏不套 PageContainer(同 /learn)。
const BattlePage = lazy(() => import("./routes/battle"));

// Dev/preview — 大陆地图视觉样张(Tiny Swords 手工构图)
const MapSamplePage = lazy(() => import("./routes/map-sample").then((m) => ({ default: m.MapSamplePage })));
// TEMP dev preview for S19 19.1b round-1 screenshot review, remove after user sign-off.
const LivingWorldPreviewPage = lazy(() =>
  import("./routes/living-world-preview").then((m) => ({ default: m.LivingWorldPreviewPage })),
);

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

// 旧 /learn/word/:id 重定向到新的 /collection/word/:id(S17 单词页迁入图鉴路由,全屏不套
// PageContainer),手法同上。
function WordDetailRedirect() {
  const { id } = useParams();
  return <Navigate to={`/collection/word/${id}`} replace />;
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

      {/* 地图视觉样张(dev,无需登录) */}
      <Route path="/map-sample" element={<Suspense fallback={<PageLoader />}><MapSamplePage /></Suspense>} />
      <Route
        path="/living-world-preview"
        element={<Suspense fallback={<PageLoader />}><LivingWorldPreviewPage /></Suspense>}
      />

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
        <Route path="/" element={<Navigate to="/base" replace />} />
        <Route path="/base" element={<BasePage />} />
        <Route path="/learn" element={<ContinentMapPage />} />
        <Route path="/learn/encounter/:phonemeId" element={<EncounterPage />} />
        <Route path="/learn/tame/:phonemeId" element={<TamePage />} />
        <Route path="/learn/phoneme/:id" element={<PhonemeDetailRedirect />} />
        <Route path="/learn/word/:id" element={<WordDetailRedirect />} />
        <Route path="/battle" element={<BattlePage />} />
        {/* 旧训练场路由 → 海盗湾(S14 整页改造) */}
        <Route path="/review" element={<Navigate to="/battle" replace />} />
        <Route
          path="/profile"
          element={
            <>
              <BackToIslandButton />
              <PageContainer><ProfilePage /></PageContainer>
            </>
          }
        />
        {/* S17 图鉴三级页面:全屏不套 PageContainer(同 /learn /battle 写法) */}
        <Route path="/collection" element={<CollectionPage />} />
        <Route path="/collection/word/:id" element={<WordDetailPage />} />
        <Route path="/collection/:phonemeId" element={<CollectionDetailPage />} />
        <Route path="/settings" element={<SettingsPage />} />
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
