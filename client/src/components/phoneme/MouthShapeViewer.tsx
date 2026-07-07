import { useState, useCallback } from "react";
import type { PhonemeMouthShapes, MouthShapeItem } from "../../types/api";
import { useT } from "../../i18n/I18nContext";

interface MouthShapeViewerProps {
  mouthShapes: PhonemeMouthShapes;
}

type TabKey = "front" | "side";

function MouthImage({ shape, onClick }: { shape: MouthShapeItem; onClick?: () => void }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full aspect-video bg-gray-100 rounded-xl flex flex-col items-center justify-center text-gray-400">
        <span className="text-5xl mb-2">👄</span>
        <span className="text-sm">{shape.description}</span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className="w-full focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200 rounded-xl
                 disabled:cursor-default cursor-pointer"
    >
      <img
        src={shape.imageUrl}
        alt={shape.description}
        onError={() => setFailed(true)}
        className="w-full h-auto rounded-xl bg-gray-50"
      />
    </button>
  );
}

export function MouthShapeViewer({ mouthShapes }: MouthShapeViewerProps) {
  const t = useT();
  const [activeTab, setActiveTab] = useState<TabKey>(
    mouthShapes.front.length > 0 ? "front" : "side",
  );
  const [lightboxShape, setLightboxShape] = useState<MouthShapeItem | null>(null);

  const currentShapes: MouthShapeItem[] = mouthShapes[activeTab];

  const tabs: { key: TabKey; label: string; shapes: MouthShapeItem[] }[] = [
    { key: "front", label: t("detail.front"), shapes: mouthShapes.front },
    { key: "side", label: t("detail.side"), shapes: mouthShapes.side },
  ].filter((tab) => tab.shapes.length > 0);

  const handleLightboxClose = useCallback(() => setLightboxShape(null), []);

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
      {/* Tab bar */}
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

      {/* Current tab images */}
      <div className="space-y-3">
        {currentShapes.map((shape, idx) => (
          <div key={idx}>
            <MouthImage
              shape={shape}
              onClick={() => setLightboxShape(shape)}
            />
            <p className="text-sm text-gray-500 mt-1.5 text-center">
              {shape.description}
            </p>
          </div>
        ))}
      </div>

      {/* Lightbox overlay */}
      {lightboxShape && (
        <button
          type="button"
          onClick={handleLightboxClose}
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4
                     cursor-default"
          aria-label={t("detail.closeLightbox")}
        >
          <div className="relative max-w-2xl w-full bg-white rounded-2xl p-4">
            <button
              type="button"
              onClick={handleLightboxClose}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-gray-100 flex items-center
                         justify-center text-gray-500 hover:bg-gray-200 transition-colors cursor-pointer
                         focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200"
              aria-label={t("detail.closeLightbox")}
            >
              ✕
            </button>
            <img
              src={lightboxShape.imageUrl}
              alt={lightboxShape.description}
              className="w-full h-auto rounded-xl"
            />
            <p className="text-sm text-gray-500 mt-3 text-center">
              {lightboxShape.description}
            </p>
          </div>
        </button>
      )}
    </>
  );
}
