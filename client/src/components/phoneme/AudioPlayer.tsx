import { Play, Pause, Repeat2, Loader, RefreshCw } from "lucide-react";
import { useAudioPlayer, SPEEDS } from "../../hooks/useAudioPlayer";
import { useT } from "../../i18n/I18nContext";

interface AudioPlayerProps {
  audioUrl: string | null;
  /** "sm"=play-only 32px / "md"=44px+speed+loop / "lg"=64px+speed+loop (default) */
  size?: "sm" | "md" | "lg";
}

export function AudioPlayer({ audioUrl, size = "lg" }: AudioPlayerProps) {
  const t = useT();
  const { play, pause, isPlaying, speed, setSpeed, loop, setLoop, isLoading, hasAudio, hasError, retry } =
    useAudioPlayer(audioUrl);

  if (!audioUrl) return null;

  // ─── sm: play-only ──────────────────────────────────────
  if (size === "sm") {
    return (
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); (isPlaying ? pause : play)(); }}
        disabled={isLoading || (!hasAudio && !hasError)}
        className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center
                   hover:bg-primary-600 active:scale-95 transition-all duration-200 cursor-pointer
                   disabled:opacity-40 disabled:cursor-not-allowed
                   focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-200"
        aria-label={isPlaying ? t("detail.pause") : t("detail.play")}
      >
        {isLoading ? <Loader className="w-3.5 h-3.5 animate-spin" />
        : isPlaying ? <Pause className="w-3.5 h-3.5" />
        : <Play className="w-3.5 h-3.5 ml-px" />}
      </button>
    );
  }

  const btnClass = size === "md"
    ? "w-11 h-11 rounded-full bg-primary-500 text-white flex items-center justify-center hover:bg-primary-600 active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-200"
    : "w-16 h-16 rounded-full bg-primary-500 text-white flex items-center justify-center hover:bg-primary-600 active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200";

  const iconClass = size === "md" ? "w-5 h-5" : "w-7 h-7";
  const gap = size === "md" ? "gap-1.5" : "gap-2";
  const speedPx = size === "md" ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-sm";
  const loopPx = size === "md" ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-sm";

  return (
    <div className={`flex items-center ${gap}`}>
      <button
        type="button"
        onClick={isPlaying ? pause : play}
        disabled={isLoading || (!hasAudio && !hasError)}
        className={btnClass}
        aria-label={isPlaying ? t("detail.pause") : t("detail.play")}
      >
        {isLoading ? <Loader className={`${iconClass} animate-spin`} />
        : isPlaying ? <Pause className={iconClass} />
        : <Play className={`${iconClass} ml-px`} />}
      </button>

      <div className="flex gap-0.5 bg-gray-100 rounded-lg p-0.5">
        {SPEEDS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSpeed(s)}
            className={`rounded-md font-semibold transition-all duration-150 cursor-pointer ${speedPx}
              ${speed === s ? "bg-white text-primary-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
          >
            {s}x
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setLoop(!loop)}
        className={`inline-flex items-center gap-1 rounded-lg font-semibold transition-all duration-150 cursor-pointer ${loopPx}
          ${loop ? "bg-primary-100 text-primary-600 shadow-sm" : "bg-gray-100 text-gray-500 hover:text-gray-700"}`}
      >
        <Repeat2 className={size === "md" ? "w-3.5 h-3.5" : "w-4 h-4"} />
        {size === "md" ? "" : t("detail.loop")}
      </button>

      {!hasAudio && !isLoading && (
        hasError ? (
          <button type="button" onClick={retry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold
                       bg-red-50 text-red-500 hover:bg-red-100 transition-colors cursor-pointer">
            <RefreshCw className="w-4 h-4" />{t("practice.retry")}
          </button>
        ) : (
          <span className="text-xs text-gray-400 italic">{t("detail.noAudio")}</span>
        )
      )}
    </div>
  );
}
