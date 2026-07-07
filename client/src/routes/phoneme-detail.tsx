import { useParams } from "react-router-dom";

export function PhonemeDetailPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-primary-600">
        Phoneme: /{id}/
      </h1>
      <p className="text-gray-500 text-lg">
        Listen to the sound, see the mouth shape, and learn the related words.
      </p>
      <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
        <span className="text-6xl">🗣️</span>
        <p className="text-gray-400 mt-2">Phoneme detail coming soon</p>
      </div>
    </div>
  );
}
