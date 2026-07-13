export interface SpeechEvalInput {
  audio: Buffer;
  refText: string;
}

export interface SpeechEvalResult {
  overall: number; // 0-100
  phonemeScore?: number; // 0-100, present when the provider gives phoneme/syllable-level detail
}

export interface SpeechEvaluator {
  evaluate(input: SpeechEvalInput): Promise<SpeechEvalResult>;
}
