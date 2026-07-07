import { Play, Pause, Repeat2, Loader, RefreshCw } from "lucide-react";
import { useAudioPlayer, SPEEDS } from "../../hooks/useAudioPlayer";
import { useT } from "../../i18n/I18nContext";

interface AudioPlayerProps {
  audioUrl: string | null;
  compact?: boolean;
}

export function AudioPlayer({ audioUrl, compact = false }: AudioPlayerProps) {
  const t = useT();
  const { play, pause, isPlaying, speed, setSpeed, loop, setLoop, isLoading, hasAudio, hasError, retry } =
    useAudioPlayer(audioUrl);

  if (!audioUrl) {
    return null;
  }

  // ─── Compact mode (play-only, small button) ─────────────
  if (compact) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          (isPlaying ? pause : play)();
        }}
        disabled={isLoading || (!hasAudio && !hasError)}
        className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center
                   hover:bg-primary-600 active:scale-95 transition-all duration-200 cursor-pointer
                   disabled:opacity-40 disabled:cursor-not-allowed
                   focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-200"
        aria-label={isPlaying ? t("detail.pause") : t("detail.play")}
      >
        {isLoading ? (
          <Loader className="w-3.5 h-3.5 animate-spin" />
        ) : isPlaying ? (
          <Pause className="w-3.5 h-3.5" />
        ) : (
          <Play className="w-3.5 h-3.5 ml-px" />
        )}
      </button>
    );
  }

  // ─── Full mode ─────────────────────────────────────────
  return (
    <div className="flex items-center gap-3 flex-wrap">
      {/* Play / Pause button */}
      <button
        type="button"
        onClick={isPlaying ? pause : play}
        disabled={isLoading || (!hasAudio && !hasError)}
        className="w-16 h-16 rounded-full bg-primary-500 text-white flex items-center justify-center
                   hover:bg-primary-600 active:scale-95 transition-all duration-200 cursor-pointer
                   disabled:opacity-40 disabled:cursor-not-allowed
                   focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200"
        aria-label={isPlaying ? t("detail.pause") : t("detail.play")}
      >
        {isLoading ? (
          <Loader className="w-7 h-7 animate-spin" />
        ) : isPlaying ? (
          <Pause className="w-7 h-7" />
        ) : (
          <Play className="w-7 h-7 ml-1" />
        )}
      </button>

      {/* Speed toggle */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
        {SPEEDS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSpeed(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer
              ${speed === s
                ? "bg-white text-primary-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
              }`}
          >
            {s}x
          </button>
        ))}
      </div>

      {/* Loop toggle */}
      <button
        type="button"
        onClick={() => setLoop(!loop)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer
          ${loop
            ? "bg-primary-100 text-primary-600 shadow-sm"
            : "bg-gray-100 text-gray-500 hover:text-gray-700"
          }`}
      >
        <Repeat2 className="w-4 h-4" />
        {t("detail.loop")}
      </button>

      {/* No audio / Error fallback */}
      {!hasAudio && !isLoading && (
        hasError ? (
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold
                       bg-red-50 text-red-500 hover:bg-red-100 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            {t("practice.retry")}
          </button>
        ) : (
          <span className="text-xs text-gray-400 italic">{t("detail.noAudio")}</span>
        )
      )}
    </div>
  );
}
