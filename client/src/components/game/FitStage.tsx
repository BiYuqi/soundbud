// S19 场景尺寸方案(2026-07-16 定案,见记忆 s19-fullscreen-cover-scale):
// 画布整幅装进视口(scale = min(vw/W, vh/H)),不裁剪、无滚动条;比例差留出的边缘
// 用与场景一致的纯色海水铺满。S20/S21 同一舞台叠内容时复用本组件。
import { useEffect, useRef, useState } from "react";

interface FitStageProps {
  width: number;
  height: number;
  seaColor: string;
  children: React.ReactNode;
}

export function FitStage({ width, height, seaColor, children }: FitStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const { clientWidth, clientHeight } = el;
      setScale(Math.min(clientWidth / width, clientHeight / height));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [width, height]);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden" style={{ backgroundColor: seaColor }}>
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          width,
          height,
          transform: `translate(-50%, -50%) scale(${scale})`,
          imageRendering: "pixelated",
        }}
      >
        {children}
      </div>
    </div>
  );
}
