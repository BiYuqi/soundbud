// S3 捕声循环:栖息点遭遇的数据/判定逻辑。
// tier 由当前 mastery 决定(<30→1 纯音标 / <70→2 同族单词 / 否则→3 双胞胎孪生怪);
// 候选怪与播放音频均由前端按 tier 规则组装(练习引擎 generateQuestions 的干扰池是全局 type 级别,
// 不区分 subtype/双胞胎,不适配这里的分层规则,故不复用该接口,只复用其"选项+correctId"判定形状)。
import { useCallback, useEffect, useState } from "react";
import { getPhonemes } from "../api/phonemes";
import { getForest } from "../api/forest";
import { getWords } from "../api/words";
import { submitCatchResult } from "../api/catch";
import { partnerSymbol } from "../game/minimalPairs";
import type { CatchResultResponse, CatchTier, PhonemeListItem } from "../types/api";

const TIER1_MASTERY_MAX = 30;
const TIER2_MASTERY_MAX = 70;

export interface EncounterCandidate {
  phonemeId: number;
  symbol: string;
  monsterSprite: string | null;
}

export type EncounterResult = "idle" | "correct" | "wrong";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandom<T>(arr: T[], count: number): T[] {
  return shuffle(arr).slice(0, count);
}

function toCandidate(p: PhonemeListItem): EncounterCandidate {
  return { phonemeId: p.id, symbol: p.symbol, monsterSprite: p.monsterSprite };
}

interface BuiltEncounter {
  tier: CatchTier;
  candidates: EncounterCandidate[];
}

function buildEncounter(target: PhonemeListItem, pool: PhonemeListItem[], mastery: number): BuiltEncounter {
  let tier: CatchTier = mastery < TIER1_MASTERY_MAX ? 1 : mastery < TIER2_MASTERY_MAX ? 2 : 3;

  if (tier === 3) {
    const partnerSym = partnerSymbol(target.symbol);
    const partner = partnerSym ? pool.find((p) => p.symbol === partnerSym) : undefined;
    if (partner) {
      return { tier, candidates: shuffle([toCandidate(target), toCandidate(partner)]) };
    }
    tier = 2; // 没有孪生对象,降级为 tier2
  }

  if (tier === 2) {
    const sameFamily = pool.filter((p) => p.id !== target.id && p.subtype === target.subtype);
    const distractors = pickRandom(sameFamily, Math.min(3, sameFamily.length));
    if (distractors.length > 0) {
      return {
        tier: 2,
        candidates: shuffle([toCandidate(target), ...distractors.map(toCandidate)]),
      };
    }
    // 同族数量不足(理论上不会发生,48 怪每族≥3 只),降级为 tier1
  }

  const crossFamily = pool.filter((p) => p.id !== target.id && p.subtype !== target.subtype);
  const distractor = pickRandom(crossFamily.length > 0 ? crossFamily : pool.filter((p) => p.id !== target.id), 1);
  return { tier: 1, candidates: shuffle([toCandidate(target), ...distractor.map(toCandidate)]) };
}

export interface UseEncounterState {
  isLoading: boolean;
  error: string | null;
  target: PhonemeListItem | null;
  candidates: EncounterCandidate[];
  tier: CatchTier;
  audioUrl: string | null;
  isCollected: boolean;
  mastery: number;
  result: EncounterResult;
  lastResponse: CatchResultResponse | null;
  /** candidatePhonemeId=null 表示强制判错(S11 倒计时超时,没有实际候选被点)。 */
  submit: (candidatePhonemeId: number | null, fastAnswer?: boolean) => Promise<CatchResultResponse | null>;
  resetResult: () => void;
  reload: () => void;
}

export function useEncounter(phonemeId: number): UseEncounterState {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [target, setTarget] = useState<PhonemeListItem | null>(null);
  const [candidates, setCandidates] = useState<EncounterCandidate[]>([]);
  const [tier, setTier] = useState<CatchTier>(1);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isCollected, setIsCollected] = useState(false);
  const [mastery, setMastery] = useState(0);
  const [result, setResult] = useState<EncounterResult>("idle");
  const [lastResponse, setLastResponse] = useState<CatchResultResponse | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      setResult("idle");
      setLastResponse(null);
      try {
        const [phonemesRes, forestRes] = await Promise.all([getPhonemes(), getForest()]);
        if (cancelled) return;

        const t = phonemesRes.phonemes.find((p) => p.id === phonemeId);
        if (!t) {
          setError("发音怪不存在");
          return;
        }

        const existing = forestRes.monsters.find((m) => m.phonemeId === phonemeId);
        const currentMastery = existing?.mastery ?? 0;
        const built = buildEncounter(t, phonemesRes.phonemes, currentMastery);

        let cry: string | null = t.audioUrl;
        if (built.tier !== 1) {
          const wordsRes = await getWords(phonemeId);
          if (cancelled) return;
          const withAudio = wordsRes.words.filter((w) => w.audioUrl);
          if (withAudio.length > 0) {
            cry = pickRandom(withAudio, 1)[0].audioUrl;
          }
        }

        setTarget(t);
        setCandidates(built.candidates);
        setTier(built.tier);
        setAudioUrl(cry);
        setIsCollected(!!existing);
        setMastery(currentMastery);
      } catch (err: unknown) {
        if (cancelled) return;
        const message =
          err && typeof err === "object" && "error" in err
            ? (err as { error: { message: string } }).error.message
            : "加载失败";
        setError(message);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [phonemeId, reloadKey]);

  const submit = useCallback(
    async (candidatePhonemeId: number | null, fastAnswer?: boolean): Promise<CatchResultResponse | null> => {
      if (!target) return null;
      const correct = candidatePhonemeId !== null && candidatePhonemeId === target.id;
      try {
        const res = await submitCatchResult({
          phonemeId: target.id,
          tier,
          correct,
          isFirstCatch: !isCollected,
          fastAnswer,
        });
        setLastResponse(res);
        setResult(correct ? "correct" : "wrong");
        return res;
      } catch {
        return null;
      }
    },
    [target, tier, isCollected],
  );

  const resetResult = useCallback(() => setResult("idle"), []);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return {
    isLoading,
    error,
    target,
    candidates,
    tier,
    audioUrl,
    isCollected,
    mastery,
    result,
    lastResponse,
    submit,
    resetResult,
    reload,
  };
}
