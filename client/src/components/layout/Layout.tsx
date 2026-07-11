import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { MobileHeader } from "./MobileHeader";
import { BottomTabBar } from "./BottomTabBar";
import { FtueProvider } from "../../context/FtueContext";
import { FtueWelcomeModal } from "../ftue/FtueWelcomeModal";

export function Layout() {
  return (
    // FtueProvider 挂在受保护区域最外层(已登录,token 就绪)——
    // 首次挂载判断新老账号一次,之后整个会话内不再重复请求。
    //
    // FtueWelcomeModal(FTUE step0)在这里挂,而不是只挂在 BasePage 内:
    // spec 原文写"/base 页顶部弹出",但 login/register 成功后实际跳转的是 /learn
    // (App.tsx 根路由 "/" 才默认 /base,登录/注册页硬编码跳 /learn,这是登录流程既有行为,
    // 本任务范围外不做改动)。若只在 BasePage 渲染,新账号注册后第一眼落地 /learn,
    // 永远看不到欢迎弹层,st ep0 形同虚设。挂在 Layout 让欢迎层作为一个真正的"首次登录挡板"
    // 出现在任意首个到达的受保护页面上,更贴合 spec 的意图("全新账号首次登录后…欢迎…")。
    <FtueProvider>
      <FtueWelcomeModal />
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
    </FtueProvider>
  );
}
