import type { ReactNode } from "react";

interface PageContainerProps {
  children: ReactNode;
}

/**
 * 内容页居中列容器(音标详情/图鉴/profile 等文字型页面用)。
 * 游戏页(大陆地图/战斗/据点)**不套**此组件,直接在 Layout 全屏区铺满。
 */
export function PageContainer({ children }: PageContainerProps) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:px-8 md:py-8 animate-fade-in">
      {children}
    </div>
  );
}
