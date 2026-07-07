import { useState, useRef, useCallback } from "react";
import { Play, Pause } from "lucide-react";
import type { PhonemeMouthShapes, MouthShapeItem } from "../../types/api";
import { useT } from "../../i18n/I18nContext";

interface MouthShapeViewerProps {
  mouthShapes: PhonemeMouthShapes;
}

type TabKey = "front" | "side";

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov)(\?|$)/i.test(url);
}

function MouthMedia({ shape }: { shape: MouthShapeItem }) {
  const [failed, setFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleClick = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, []);

  const handleEnded = useCallback(() => {
    setIsPlaying(false);
  }, []);

  if (failed) {
    return (
      <div className="w-full aspect-video bg-gray-100 rounded-xl flex flex-col items-center justify-center text-gray-400">
        <span className="text-5xl mb-2">👄</span>
        <span className="text-sm">{shape.description}</span>
      </div>
    );
  }

  const url = shape.imageUrl;

  if (isVideoUrl(url)) {
    return (
      <div
        className="relative w-full rounded-xl overflow-hidden cursor-pointer group
                   focus-within:ring-4 focus-within:ring-primary-200"
        onClick={handleClick}
        role="button"
        tabIndex={0}
        aria-label={isPlaying ? "暂停口型视频" : "播放口型视频"}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleClick();
          }
        }}
      >
        <video
          ref={videoRef}
          src={url}
          playsInline
          onError={() => setFailed(true)}
          onEnded={handleEnded}
          className="w-full h-auto rounded-xl bg-gray-50"
        />

        {/* Play/pause indicator overlay */}
        <div
          className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200
            ${isPlaying ? "opacity-0 group-hover:opacity-100" : "opacity-100"}`}
        >
          <div className="w-14 h-14 rounded-full bg-black/40 flex items-center justify-center
                          group-hover:bg-black/60 transition-colors">
            {isPlaying
              ? <Pause className="w-6 h-6 text-white" />
              : <Play className="w-6 h-6 text-white ml-0.5" />
            }
          </div>
        </div>
      </div>
    );
  }

  // Static image — no lightbox, just display
  return (
    <div className="w-full rounded-xl overflow-hidden">
      <img
        src={url}
        alt={shape.description}
        onError={() => setFailed(true)}
        className="w-full h-auto rounded-xl bg-gray-50"
      />
    </div>
  );
}

export function MouthShapeViewer({ mouthShapes }: MouthShapeViewerProps) {
  const t = useT();
  const [activeTab, setActiveTab] = useState<TabKey>(
    mouthShapes.front.length > 0 ? "front" : "side",
  );

  const currentShapes: MouthShapeItem[] = mouthShapes[activeTab];

  const tabs = (
    [
      { key: "front" as const, label: t("detail.front"), shapes: mouthShapes.front },
      { key: "side" as const, label: t("detail.side"), shapes: mouthShapes.side },
    ] as const
  ).filter((tab) => tab.shapes.length > 0);

  if (tabs.length === 0) {
    return (
      <div className="bg-gray-50 rounded-2xl border border-gray-200 p-6 text-center text-gray-400">
        <span className="text-4xl block mb-2">👄</span>
        <p className="text-sm">{t("detail.noMouthShape")}</p>
      </div>
    );
  }

  return (
    <>
      {/* Tab bar — only show when multiple views */}
      {tabs.length > 1 && (
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-3">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer
                ${activeTab === tab.key
                  ? "bg-white text-primary-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Current tab media */}
      <div className="space-y-3">
        {currentShapes.map((shape, idx) => (
          <div key={idx}>
            <MouthMedia shape={shape} />
            <p className="text-sm text-gray-500 mt-1.5 text-center">
              {shape.description}
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
