import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { MobileHeader } from "./MobileHeader";
import { BottomTabBar } from "./BottomTabBar";

export function Layout() {
  return (
    <div className="flex h-dvh bg-amber-50">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Header */}
        <MobileHeader />

        {/* Main Content — 全屏铺满区。宽度由各页自决:
            内容页在 App.tsx 路由表套 <PageContainer>(居中列),
            游戏页(地图/战斗/据点)不套、直接铺满。 */}
        <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <BottomTabBar />
    </div>
  );
}
