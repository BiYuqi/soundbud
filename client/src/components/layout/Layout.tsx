// S19 19.1 —— 整岛即导航,删掉 Sidebar/BottomTabBar/MobileHeader,Layout 只剩全屏容器
// (原先侧栏/移动端菜单里的语言切换、音效开关、登出迁入 /settings,见 SettingsPage)。
// 桌面 only(用户 2026-07-16 定案放弃移动端),不再写 md: 响应式分支。
import { Outlet } from "react-router-dom";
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
    // 永远看不到欢迎弹层,step0 形同虚设。挂在 Layout 让欢迎层作为一个真正的"首次登录挡板"
    // 出现在任意首个到达的受保护页面上,更贴合 spec 的意图("全新账号首次登录后…欢迎…")。
    <FtueProvider>
      <FtueWelcomeModal />
      <div className="h-dvh w-dvw overflow-y-auto bg-amber-50">
        <Outlet />
      </div>
    </FtueProvider>
  );
}
