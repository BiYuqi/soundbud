// S19 19.1 —— Sidebar/BottomTabBar 删除后,原先依赖侧栏返回的页面(learn/battle/collection/
// profile)统一补这个左上角「回岛」按钮,避免死胡同。fixed 定位,不依赖各页自己的滚动容器。
import { useNavigate } from "react-router-dom";
import { useT } from "../../i18n/I18nContext";

export function BackToIslandButton() {
  const navigate = useNavigate();
  const t = useT();

  return (
    <button
      type="button"
      onClick={() => navigate("/base")}
      className="fixed left-4 top-4 z-50 flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-2
                 text-sm font-bold text-primary-600 shadow-md backdrop-blur-sm transition-all
                 hover:bg-white active:scale-95 cursor-pointer"
    >
      <span aria-hidden>←</span>
      {t("base.backToIsland")}
    </button>
  );
}
