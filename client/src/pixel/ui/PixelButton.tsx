import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "danger" | "gold" | "stone";

export interface PixelButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: Variant;
}

const VARIANT: Record<Variant, { bg: string; edge: string; text: string }> = {
  primary: { bg: "#35c9a3", edge: "#1c7a63", text: "#0c2e27" },
  danger: { bg: "#e5484d", edge: "#a01e22", text: "#fff" },
  gold: { bg: "#f2c14e", edge: "#a97e18", text: "#3a2b06" },
  stone: { bg: "#7f8794", edge: "#3d4451", text: "#fff" },
};

/**
 * 像素按钮 —— 底部硬阴影模拟凸起,按下位移。触控区 ≥44px(儿童友好)。
 */
export function PixelButton({ children, variant = "primary", className, style, disabled, ...rest }: PixelButtonProps) {
  const v = VARIANT[variant];
  return (
    <button
      disabled={disabled}
      className={`font-pixel select-none px-5 min-h-[44px] text-sm font-bold transition-transform active:translate-y-[3px] active:shadow-none disabled:opacity-50 disabled:active:translate-y-0${className ? ` ${className}` : ""}`}
      style={{
        color: v.text,
        background: v.bg,
        boxShadow: disabled ? "none" : `0 4px 0 0 ${v.edge}`,
        imageRendering: "pixelated",
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
