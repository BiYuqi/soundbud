// S14 海盗湾 —— 训练场 /review 整页改造:健身环模式,听辨=出招。
// 全屏页,不套 PageContainer(同 /learn 写法)。出题只用练习引擎的 generateQuestions 读题目,
// 不调 submitAnswers(那套写入平行的 LearningProgress 掌握度系统,和本任务经
// /api/battle/settle 入账的 UserPhoneme 是两回事,混调会数据语义混乱)。
// 战斗数值全在 game/battleConfig.ts;血量/奖励以 /api/battle/settle 响应为权威,不信本地镜像值。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useT } from "../i18n/I18nContext";
import { useFtue } from "../context/FtueContext";
import { useAudioPlayer } from "../hooks/useAudioPlayer";
import { useCountdownSpeed } from "../hooks/useCountdownSpeed";
import { getBattleToday, settleBattle } from "../api/battle";
import { getPhonemes } from "../api/phonemes";
import { generateQuestions } from "../api/practice";
import type { BattleTodayResponse, BattleSettleResponse, ListenQuestion, MinimalQuestion } from "../types/api";
import { BATTLE_CONFIG, computeDamage } from "../game/battleConfig";
import { COUNTDOWN_PRESETS } from "../game/config";
import { CandidateButton } from "../components/game/CandidateButton";
import { CountdownRing } from "../components/game/CountdownRing";
import { ISLAND_KEYFRAMES } from "../components/game/IslandScene";
import { PixelCard } from "../components/ui/PixelCard";
import { BackToIslandButton } from "../components/layout/BackToIslandButton";
import { useFloatingText, PopIn, ShakeBox } from "../pixel/motion";
import { sfx } from "../audio/sfx";

import waterUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Background color.png";
import coinUrl from "../assets/pixel/Tiny Swords (Free Pack)/UI Elements/UI Elements/Icons/Icon_03.png";
import warriorIdleUrl from "../assets/pixel/Tiny Swords (Free Pack)/Units/Purple Units/Warrior/Warrior_Idle.png";
import warriorAttackUrl from "../assets/pixel/Tiny Swords (Free Pack)/Units/Purple Units/Warrior/Warrior_Attack1.png";

type BattleQuestion = ListenQuestion | MinimalQuestion;
type BattlePhase = "playing" | "won" | "lost" | "roundsOver";

const BOSS_FRAME = 192;
const BOSS_IDLE_FRAMES = 8;
const BOSS_ATTACK_FRAMES = 4;
// 用户反馈:/base 页守卫/巡逻兵/船员统一用紫色 Warrior 站姿代表"海盗"(素材包无专属海盗贴图,
// 见 living-world-buildings.ts / ambient-assets.ts 的注释),这里的 Boss 之前用的是红色 Lancer,
// 和 /base 的"海盗"形象对不上,换成同一套 Warrior_Idle/Warrior_Attack1 保持全局一致。
// 裁剪窗口手法沿用 S14fix R3 的思路(见下方 BOSS_KEYFRAMES):内层 div 尺寸设为裁剪窗口大小,
// backgroundPosition 的 keyframes from/to 同时编码"裁剪偏移"+"逐帧步进偏移"。
// 实测 Warrior_Idle 8 帧非透明像素包围盒并集是 x:[59,143] y:[48,137](84×89),四周各留 15px
// 余量得到裁剪窗口 x:[44,158) y:[33,152),对应 114×119。Warrior_Attack1 挥剑的刀光扫到
// x≈163,超出裁剪窗口右边界会被裁掉一截——裁剪窗口按 idle 定,不为迁就攻击特效把 idle 站姿
// 缩小,和 Lancer 那版的取舍一致。
const BOSS_CROP_X = 44;
const BOSS_CROP_Y = 33;
const BOSS_CROP_W = 114;
const BOSS_CROP_H = 119;
// 展示高度分两档,按视口宽度切换(见下方 useIsCompactViewport,断点 768px 与 Layout.tsx 的
// md: 断点一致):移动端窄屏(问题2 一屏预算紧张)用压缩过的 COMPACT 值;桌面端(≥768px)维持
// 早前已验收通过的观感量级,不因为凑手机一屏预算而把桌面也顺带缩小(桌面纵向空间本就充裕,
// 缩小没有任何空间收益,纯粹是视觉倒退)。裁剪掉透明留白后,即使 COMPACT 档比旧版 200px 方框
// 更矮,人物观感也依然更大更饱满("顶天立地"),不是单纯缩小。
// 上一轮放到 200/420 后用户反馈实机有滚动条闪动(翻页/攻击动画时内容高度有细微波动,
// 候选卡 2 个 vs 4 个本身高度就不同,叠加动画层级,放太大导致几乎没有余量,一波动就顶到
// overflow-auto 的临界点)。按用户要求直接调小留出安全余量,不用打满整个可用空间。
const BOSS_DISPLAY_H_COMPACT = 130;
const BOSS_DISPLAY_H_REGULAR = 280;
const BOSS_ATTACK_DURATION_MS = 450;
const ROUND_FEEDBACK_MS = 900;

const BOSS_KEYFRAMES = `
@keyframes boss-idle-slide {
  from { background-position: -${BOSS_CROP_X}px -${BOSS_CROP_Y}px; }
  to   { background-position: -${BOSS_CROP_X + BOSS_FRAME * BOSS_IDLE_FRAMES}px -${BOSS_CROP_Y}px; }
}
@keyframes boss-attack-slide {
  from { background-position: -${BOSS_CROP_X}px -${BOSS_CROP_Y}px; }
  to   { background-position: -${BOSS_CROP_X + BOSS_FRAME * BOSS_ATTACK_FRAMES}px -${BOSS_CROP_Y}px; }
}
`;

// 断点和 components/layout/Layout.tsx 的 md:(768px)一致——那是全站切换"手机底部 Tab 栏"
// vs "桌面侧边栏"布局的分界线,顺手复用同一断点判断"紧凑/常规"两套尺寸,不用另起一套标准。
// 只在 battle.tsx 内部用,故不抽到 hooks/ 目录(避免过度抽象一个仅一处消费的小工具)。
const COMPACT_BREAKPOINT_PX = 768;

function useIsCompactViewport(): boolean {
  const [isCompact, setIsCompact] = useState(
    () => typeof window !== "undefined" && window.innerWidth < COMPACT_BREAKPOINT_PX,
  );
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${COMPACT_BREAKPOINT_PX - 1}px)`);
    const handler = () => setIsCompact(mq.matches);
    handler();
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isCompact;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** mastery 越低权重越高(<50 权重 3,<80 权重 2,否则 1),出题偏向复习薄弱音标。 */
function weightFor(mastery: number): number {
  if (mastery < 50) return 3;
  if (mastery < 80) return 2;
  return 1;
}

function buildWeightedIds(pool: BattleTodayResponse["phonemePool"]): number[] {
  const weighted: number[] = [];
  for (const p of pool) {
    for (let i = 0; i < weightFor(p.mastery); i++) weighted.push(p.phonemeId);
  }
  return shuffle(weighted);
}

/**
 * 出题池:listen 按加权 id 逐个单点采样(phonemeIds 传单元素数组时,服务端 pool 恰好=该音标,
 * 保真加权);minimal 需要同族至少 2 个 id 才能配对,改用「加权抽样出的去重 id 子集」一次性请求,
 * 无法逐题精确加权,但子集本身已偏向低掌握度音标,足够复习导向。
 */
async function buildQuestionQueue(pool: BattleTodayResponse["phonemePool"]): Promise<BattleQuestion[]> {
  if (pool.length === 0) return [];
  const weightedIds = buildWeightedIds(pool);
  const listenQuota = Math.min(weightedIds.length, Math.ceil(BATTLE_CONFIG.MAX_ROUNDS * 0.55));
  const minimalQuota = BATTLE_CONFIG.MAX_ROUNDS - listenQuota;

  const listenIds = weightedIds.slice(0, listenQuota);
  const listenResults = await Promise.all(
    listenIds.map((id) =>
      generateQuestions({ type: "listen", count: 1, phonemeIds: [id] })
        .then((r) => r.questions.filter((q): q is ListenQuestion => q.type === "listen"))
        .catch(() => [] as ListenQuestion[]),
    ),
  );
  const listenQuestions = listenResults.flat();

  const uniqueBiasedIds = [...new Set(weightedIds)].slice(0, Math.max(2, Math.min(6, pool.length)));
  let minimalQuestions: MinimalQuestion[] = [];
  if (uniqueBiasedIds.length >= 2 && minimalQuota > 0) {
    try {
      const r = await generateQuestions({ type: "minimal", count: minimalQuota, phonemeIds: uniqueBiasedIds });
      minimalQuestions = r.questions.filter((q): q is MinimalQuestion => q.type === "minimal");
    } catch {
      minimalQuestions = [];
    }
  }

  return shuffle([...listenQuestions, ...minimalQuestions]).slice(0, BATTLE_CONFIG.MAX_ROUNDS);
}

interface BossSpriteProps {
  /** true 时短暂切到反击动画(玩家答错/超时),播完自动回 idle。 */
  attacking: boolean;
  /** 变化即触发一次受击闪白 + 抖动(玩家答对)。0 = 尚未命中过,不渲染闪光层。 */
  hitToken: number;
  /** 展示高度(px)——移动端紧凑档 / 桌面常规档,由调用方按 useIsCompactViewport 传入。 */
  displayH: number;
}

/** Boss 精灵(Tiny Swords Purple Warrior,与 /base 的海盗守卫同款)—— 与 CandidateButton 同款
 * "帧尺寸容器 + scale + steps() 位移动画"裁帧手法,不用 <img> 缩放变形;区别在于内层容器
 * 尺寸不是整帧 320×320,而是 BOSS_CROP_W×H 的裁剪窗口(见上方常量注释)——CSS background
 * 只在元素自身盒子范围内绘制,窗口外的透明留白天然不进渲染,不需要额外一层裁剪容器。
 * 舞台光晕(纯 CSS radial-gradient 椭圆,无新素材)衬在精灵身后,让 Boss 从水纹背景里"跳出来"。 */
function BossSprite({ attacking, hitToken, displayH }: BossSpriteProps) {
  const scale = displayH / BOSS_CROP_H;
  const displayW = Math.round(BOSS_CROP_W * scale);
  return (
    <ShakeBox shakeKey={hitToken} intensity={7}>
      <div className="relative" style={{ width: displayW, height: displayH }}>
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: displayW * 2.1,
            height: displayH * 0.72,
            background:
              "radial-gradient(ellipse at center, rgba(127,29,29,0.55) 0%, rgba(69,10,10,0.32) 48%, rgba(69,10,10,0) 75%)",
          }}
        />
        <div className="pixelated absolute left-0 top-0 overflow-hidden" style={{ width: displayW, height: displayH }}>
          <div
            style={{
              width: BOSS_CROP_W,
              height: BOSS_CROP_H,
              backgroundImage: `url("${attacking ? warriorAttackUrl : warriorIdleUrl}")`,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
              animation: attacking
                ? `boss-attack-slide ${BOSS_ATTACK_DURATION_MS}ms steps(${BOSS_ATTACK_FRAMES}) 1`
                : `boss-idle-slide 1.4s steps(${BOSS_IDLE_FRAMES}) infinite`,
            }}
          />
        </div>
        <AnimatePresence>
          {hitToken > 0 && (
            <motion.div
              key={hitToken}
              className="pointer-events-none absolute inset-0 rounded-full bg-white"
              initial={{ opacity: 0.75 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            />
          )}
        </AnimatePresence>
      </div>
    </ShakeBox>
  );
}

// 军团站位的可视化(精灵行+"+1"飘字)按用户反馈整块去掉——助阵加伤这个机制本身保留
// (legion.length 仍计入 finishRound 的伤害结算,见下方),只是不再渲染展示,省出的高度让 Boss
// 更大、候选卡贴底。

type LoadState = { status: "loading" } | { status: "error"; message: string } | { status: "empty" } | { status: "ready" };

export default function BattlePage() {
  const t = useT();
  const navigate = useNavigate();
  const ftue = useFtue();
  const [speed] = useCountdownSpeed();
  const countdownSeconds = ftue.status === "active" ? null : COUNTDOWN_PRESETS[speed];
  // 问题2 的压缩只对移动端窄屏生效;桌面端(此前已验收通过)维持原尺寸,见上方常量注释。
  const isCompact = useIsCompactViewport();

  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });
  // 数据备好(loadState==="ready")后不直接开打——按用户反馈,之前进页面就自动播叫声+启动倒计时,
  // 孩子完全没有准备时间。加一道"开始战斗"确认屏,点了才把 started 置 true,音频自动播放的
  // effect 也据此把关(见下方 audio 相关 useEffect)。每次 loadBattle() 重新拉数据都会复位,
  // 保证"再来一次"这类重开场景也要重新点开始,不会突然自动播放吓到人。
  const [started, setStarted] = useState(false);
  const [today, setToday] = useState<BattleTodayResponse | null>(null);
  const [monsterSprites, setMonsterSprites] = useState<Record<number, string | null>>({});
  const [queue, setQueue] = useState<BattleQuestion[]>([]);
  const [roundIndex, setRoundIndex] = useState(0);

  const [bossMaxHp, setBossMaxHp] = useState(0);
  const [bossHp, setBossHp] = useState(0);
  const [phase, setPhase] = useState<BattlePhase>("playing");
  const [hearts, setHearts] = useState<number>(BATTLE_CONFIG.HEARTS_MAX);
  const [combo, setCombo] = useState(0);
  const [sessionRewards, setSessionRewards] = useState<BattleSettleResponse["rewards"]>([]);
  const [firstVictoryBonus, setFirstVictoryBonus] = useState<BattleSettleResponse["firstVictoryBonus"]>(null);

  const [submitting, setSubmitting] = useState(false);
  const [wrongId, setWrongId] = useState<number | null>(null);
  const [shakeSeq, setShakeSeq] = useState(0);
  const [screenShakeToken, setScreenShakeToken] = useState(0);
  const [bossHitToken, setBossHitToken] = useState(0);
  const [bossAttacking, setBossAttacking] = useState(false);

  const [countdownRunning, setCountdownRunning] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const hasStartedCountdownRef = useRef(false);
  const countdownStartedAtRef = useRef<number | null>(null);
  const countdownDelayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { push, Layer } = useFloatingText();

  const legion = today?.legion ?? [];
  // 服务端算好了但之前一直没接的字段——Boss 是"每日"的,今天已经把血打空后,damageDealt 会
  // 卡在 bossMaxHp 直到明天日期变了才刷新回满血,今天再进来 bossHp 永远是 0(实测复现:用户
  // 反馈"血条消失了",查库定位到这只 320 血的 Boss 当天 damageDealt 已经等于 320)。按用户
  // 拍板:今天已获胜后仍可继续玩(练习拿音块/掌握度奖励不受影响,settleCatch 那条线本就不看
  // Boss 血量),只是不能再用一条空血条冒充"还在打"——下方用徽章替换掉数字血条。
  const alreadyWonToday = today?.wonToday ?? false;
  const currentQuestion = queue[roundIndex] ?? null;

  const candidates = useMemo(
    () =>
      currentQuestion
        ? currentQuestion.options.map((o) => ({
            phonemeId: Number(o.id),
            symbol: o.symbol,
            monsterSprite: monsterSprites[Number(o.id)] ?? null,
          }))
        : [],
    [currentQuestion, monsterSprites],
  );

  // capped=true 的音标不能被静默丢弃——不然孩子会看到"打对了但战利品里凭空少一行",
  // 不知道是今日该音标的再遇额度已经用完(见 catch.ts settleCatch 的 rewardCapped)。
  const rewardSummary = useMemo(() => {
    const map = new Map<number, { phonemeId: number; symbol: string; blocks: number; capped: boolean }>();
    for (const r of sessionRewards) {
      if (r.blocksEarned <= 0 && !(r.correct && r.rewardCapped)) continue;
      const symbol = today?.phonemePool.find((p) => p.phonemeId === r.phonemeId)?.symbol ?? "?";
      const existing = map.get(r.phonemeId);
      if (existing) {
        existing.blocks += r.blocksEarned;
        if (r.rewardCapped) existing.capped = true;
      } else {
        map.set(r.phonemeId, { phonemeId: r.phonemeId, symbol, blocks: r.blocksEarned, capped: r.correct && r.rewardCapped });
      }
    }
    return [...map.values()];
  }, [sessionRewards, today]);

  // React StrictMode 在 dev 下会把挂载 effect 双调一次(见下方 useEffect),两次 loadBattle()
  // 并发跑,谁的网络请求后到就用谁的结果覆盖 state——如果先发的那次反而后 resolve,会在用户已经
  // 开始答题后突然用一份新随机出的 queue 静默覆盖 queue/roundIndex/hearts/combo,连带把当前正在播的
  // 那首音频换成另一首,听感上就是"平白无故声音断了"且控制台无报错(实测用 Playwright 抓包复现:
  // 挂载 3s 内 /api/battle/today 打了两次)。用 loadTokenRef 只认最后一次调用的结果,和
  // useAudioPlayer.ts 里 playTokenRef 是同一手法。
  const loadTokenRef = useRef(0);

  const loadBattle = useCallback(async () => {
    const token = ++loadTokenRef.current;
    setLoadState({ status: "loading" });
    setStarted(false);
    try {
      const [todayRes, phonemesRes] = await Promise.all([getBattleToday(), getPhonemes()]);
      if (loadTokenRef.current !== token) return;
      const spriteMap: Record<number, string | null> = {};
      for (const p of phonemesRes.phonemes) spriteMap[p.id] = p.monsterSprite;
      setMonsterSprites(spriteMap);
      setToday(todayRes);
      setBossMaxHp(todayRes.bossMaxHp);
      setBossHp(todayRes.bossHp);

      if (todayRes.caughtCount === 0) {
        setLoadState({ status: "empty" });
        return;
      }

      const builtQueue = await buildQuestionQueue(todayRes.phonemePool);
      if (loadTokenRef.current !== token) return;
      setQueue(builtQueue);
      setRoundIndex(0);
      setHearts(BATTLE_CONFIG.HEARTS_MAX);
      setCombo(0);
      setPhase("playing");
      setSessionRewards([]);
      setFirstVictoryBonus(null);
      if (builtQueue.length > 0) {
        setLoadState({ status: "ready" });
      } else {
        setLoadState({ status: "error", message: t("error.loadFailed") });
      }
    } catch (err) {
      if (loadTokenRef.current !== token) return;
      const message = err instanceof Error ? err.message : t("error.loadFailed");
      setLoadState({ status: "error", message });
    }
  }, [t]);

  useEffect(() => {
    loadBattle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 每回合切题:重置倒计时起跑状态(同一页面组件全程复用,不像遭遇页靠路由参数变化重挂载)。
  useEffect(() => {
    hasStartedCountdownRef.current = false;
    countdownStartedAtRef.current = null;
    setCountdownRunning(false);
    setTimedOut(false);
    if (countdownDelayTimerRef.current) {
      clearTimeout(countdownDelayTimerRef.current);
      countdownDelayTimerRef.current = null;
    }
  }, [roundIndex]);

  useEffect(() => {
    return () => {
      if (countdownDelayTimerRef.current) clearTimeout(countdownDelayTimerRef.current);
    };
  }, []);

  const handleAudioEnded = useCallback(() => {
    if (hasStartedCountdownRef.current || countdownSeconds === null) return;
    hasStartedCountdownRef.current = true;
    countdownDelayTimerRef.current = setTimeout(() => {
      countdownStartedAtRef.current = performance.now();
      setCountdownRunning(true);
    }, 300);
  }, [countdownSeconds]);

  const audio = useAudioPlayer(currentQuestion?.audioUrl ?? null, handleAudioEnded);

  // 根因(Playwright 长会话+诊断日志实锤定位,不是猜的):这里原来依赖 currentQuestion?.audioUrl
  // (URL 字符串本身)。素材池只有 15~48 个音频文件,15 回合的一局里两个相邻回合的题目"恰好用
  // 同一个音标的音频"是常事(尤其 minimal 配对复用同一个音标)——这种情况下 audioUrl 字符串值
  // 没变,这条 effect 的依赖比较不出差异,根本不会重新执行,新回合既不会重播、也不会挂新的
  // ended 监听器,handleAudioEnded 从此再也不会为这个回合触发,倒计时永远起不来——用户反馈的
  // "播完了但卡住、点重听也没用",查到的正是这个:window.__audioDebug 显示的"ended:true"其实是
  // 上一回合遗留的、从未被替换的 audio 元素,只是它的 src 恰好和这一回合又需要的 URL 一样,看着
  // 像是"这一回合播完了"。第一版改成依赖 questionId 结果同样会卡(见下),换成 roundIndex——
  // 出题按 mastery 加权,同一个音标权重高时会在同一局队列里出现在好几个位置,"listen-{phonemeId}"
  // 这个 questionId 本身在同一局内都可能重复,不够唯一;roundIndex 就是数组下标,每回合保证
  // 递增,是唯一真正"每回合必变"的值。此时 audioRef.current 早已指向内容对的那个元素(hasAudio
  // 也早已是 true,不需要重新加载),直接调 play() 从头重播、挂一个全新的 ended 监听器即可,不需要
  // 也不应该为此专门去重建 audio 元素。
  useEffect(() => {
    if (started && audio.hasAudio) audio.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, audio.hasAudio, roundIndex]);

  const finishRound = useCallback(
    async (correct: boolean, pickedId: number | null) => {
      if (!currentQuestion || submitting || phase !== "playing") return;
      setSubmitting(true);

      const targetPhonemeId = Number(currentQuestion.correctId);
      let playerDamage = 0;
      let isCrit = false;
      let newCombo = combo;

      if (correct) {
        newCombo = combo + 1;
        setCombo(newCombo);
        const elapsedSec =
          countdownStartedAtRef.current !== null ? (performance.now() - countdownStartedAtRef.current) / 1000 : Infinity;
        const remainingRatio =
          countdownSeconds !== null && countdownSeconds > 0 ? Math.max(0, (countdownSeconds - elapsedSec) / countdownSeconds) : 0;
        isCrit = remainingRatio > BATTLE_CONFIG.CRIT_TIME_RATIO;
        playerDamage = computeDamage(newCombo, isCrit);
      } else {
        newCombo = 0;
        setCombo(0);
      }

      const legionDamage = legion.length * BATTLE_CONFIG.LEGION_AUTO_DAMAGE;
      const roundDamage = playerDamage + legionDamage;

      if (correct) {
        sfx.hit();
        if (isCrit) {
          sfx.combo(newCombo);
          push(t("battle.critText"), { crit: true, color: "#f2c14e", offsetY: -30 });
          setTimeout(() => push(`-${playerDamage}`, { crit: true, color: "#ef4444", offsetY: 24 }), 120);
        } else {
          push(`-${playerDamage}`, { color: "#ef4444" });
        }
        setBossHitToken((v) => v + 1);
      } else {
        sfx.hurt();
        setWrongId(pickedId);
        setShakeSeq((s) => s + 1);
        setScreenShakeToken((s) => s + 1);
        setBossAttacking(true);
        setHearts((h) => Math.max(0, h - 1));
        setTimeout(() => setBossAttacking(false), BOSS_ATTACK_DURATION_MS);
      }

      let settleRes: BattleSettleResponse | null = null;
      try {
        settleRes = await settleBattle({ rounds: [{ phonemeId: targetPhonemeId, correct }], damageDealt: roundDamage });
      } catch {
        settleRes = null;
      }

      await new Promise((resolve) => setTimeout(resolve, ROUND_FEEDBACK_MS));

      if (settleRes) {
        setBossMaxHp(settleRes.bossMaxHp);
        setBossHp(settleRes.bossHp);
        if (settleRes.rewards.length > 0) {
          const rewards = settleRes.rewards;
          setSessionRewards((prev) => [...prev, ...rewards]);
        }
        if (settleRes.justWon) {
          setFirstVictoryBonus(settleRes.firstVictoryBonus);
          sfx.victory();
          setPhase("won");
          setSubmitting(false);
          return;
        }
      }

      const heartsAfter = correct ? hearts : Math.max(0, hearts - 1);
      if (heartsAfter <= 0) {
        sfx.defeat();
        setPhase("lost");
        setSubmitting(false);
        return;
      }

      const nextIndex = roundIndex + 1;
      if (nextIndex >= queue.length || nextIndex >= BATTLE_CONFIG.MAX_ROUNDS) {
        setPhase("roundsOver");
        setSubmitting(false);
        return;
      }

      setWrongId(null);
      setRoundIndex(nextIndex);
      setSubmitting(false);
    },
    [currentQuestion, submitting, phase, combo, countdownSeconds, legion.length, hearts, roundIndex, queue.length, push, t],
  );

  const handlePick = useCallback(
    (candidatePhonemeId: number) => {
      if (!currentQuestion || submitting || phase !== "playing" || timedOut) return;
      const correct = String(candidatePhonemeId) === currentQuestion.correctId;
      finishRound(correct, candidatePhonemeId);
    },
    [currentQuestion, submitting, phase, timedOut, finishRound],
  );

  const handleTimeout = useCallback(() => {
    if (submitting || phase !== "playing" || timedOut) return;
    setTimedOut(true);
    finishRound(false, null);
  }, [submitting, phase, timedOut, finishRound]);

  if (loadState.status === "loading") {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center gap-2"
        style={{ backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" }}
      >
        <BackToIslandButton />
        <span className="animate-bounce text-5xl">⚔️</span>
        <span className="font-semibold text-land-700">{t("battle.loading")}</span>
      </div>
    );
  }

  if (loadState.status === "error") {
    return (
      <div
        className="relative flex h-full w-full flex-col items-center justify-center gap-3"
        style={{ backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" }}
      >
        <BackToIslandButton />
        <span className="text-sm text-red-600">{loadState.message}</span>
        <button
          type="button"
          onClick={loadBattle}
          className="rounded-full bg-red-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
        >
          {t("error.tryAgain")}
        </button>
      </div>
    );
  }

  if (loadState.status === "empty") {
    return (
      <div
        className="relative flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center"
        style={{ backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" }}
      >
        <BackToIslandButton />
        <span className="text-6xl">🏝️</span>
        <h2 className="text-xl font-bold text-land-700">{t("battle.emptyTitle")}</h2>
        <p className="text-sm text-land-500">{t("battle.emptyHint")}</p>
        <button
          type="button"
          onClick={() => navigate("/learn")}
          className="mt-2 inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-3 text-lg font-semibold text-white hover:bg-primary-600"
        >
          🗺️ {t("battle.emptyCta")}
        </button>
      </div>
    );
  }

  // 数据备好但孩子还没点"开始"——不直接进战斗(见上方 started 状态注释)。这里复用 BossSprite
  // 展示 Boss 待机动画当预告,不接倒计时/音频,纯静态展示。
  if (loadState.status === "ready" && !started) {
    const previewH = isCompact ? BOSS_DISPLAY_H_COMPACT : BOSS_DISPLAY_H_REGULAR;
    return (
      <div
        className="relative flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center"
        style={{ backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" }}
      >
        <BackToIslandButton />
        <style>{BOSS_KEYFRAMES}</style>
        <div className="relative flex items-center justify-center" style={{ width: Math.round(BOSS_CROP_W * (previewH / BOSS_CROP_H)), height: previewH }}>
          <BossSprite attacking={false} hitToken={0} displayH={previewH} />
        </div>
        <h2 className="text-2xl font-bold text-land-700 md:text-3xl">{t("battle.readyTitle")}</h2>
        <p className="text-base text-land-500 md:text-lg">{t("battle.readyHint")}</p>
        {alreadyWonToday && (
          <p className="-mt-2 text-sm font-bold text-emerald-600 md:text-base">{t("battle.wonTodayHint")}</p>
        )}
        <button
          type="button"
          onClick={() => setStarted(true)}
          className="mt-2 inline-flex items-center gap-2 rounded-xl bg-primary-500 px-8 py-3 text-lg font-semibold text-white hover:bg-primary-600"
        >
          ⚔️ {t("battle.startCta")}
        </button>
      </div>
    );
  }

  // 按用户反馈进一步调小(此前桌面端 96px 明显偏大);移动端 h-9(36px)配 44px 环,桌面端
  // md: h-14(56px)配 76px 环——"重听"是次要控件,不需要占那么大的视觉分量
  // (遭遇页 soundButton 是独立定义,不受影响)。
  // autoplayBlocked:浏览器把每回合的自动播放判定成了非用户直接触发,静默拦截(不是没声音的
  // bug,是策略拦截)——孩子听感上就是"突然卡住、没声音也没倒计时",因为倒计时靠 onEnded 触发,
  // 播放没成功这条链路根本没启动。这里加醒目的脉冲提示,告诉孩子"点这里听",点了就是真实点击,
  // 不受该策略影响,能正常播完触发倒计时。
  // 用户反馈过"卡住了,点黄色图标也没反应,控制台没报错"——排查发现按钮原来靠
  // `disabled={!audio.hasAudio}` 挡住:一旦 hasAudio 因为某种原因(网络请求挂起等,
  // 见 useAudioPlayer.ts 里新加的 8s 超时兜底注释)卡在 false 上出不来,这颗按钮就会永久
  // disabled,点了自然没反应,而且没有任何提示——不是没做兜底,是这颗兜底按钮自己先失效了。
  // 改成不再无条件 disabled,hasError 时优先 retry()(重新发起加载)而不是 play(),
  // 给孩子一个任何情况下都点得动的出口。
  const soundButton = (
    <button
      type="button"
      onClick={() => (audio.hasError ? audio.retry() : audio.play())}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 text-lg shadow-md transition-transform hover:scale-105 md:h-14 md:w-14 md:text-2xl ${
        audio.autoplayBlocked || audio.hasError ? "animate-pulse ring-4 ring-amber-300" : ""
      }`}
      aria-label={t("battle.replay")}
    >
      🔊
    </button>
  );

  return (
    <div
      // 根因(已用 Playwright 实测定位,不是猜的):答错时外层 ShakeBox 对整块内容做 translateX
      // 抖动([0,-5,5,-3,3,0]px 来回摆,方向会反转),transform 位移会被 overflow-auto 容器计入
      // 可滚动区域,摆到正向那一下就把 scrollWidth 顶出 clientWidth 几像素,瞬间冒出一条横向
      // 滚动条(这个页面本来也不需要横向滚动)。纵向滚动作为极端内容量兜底还留着,横向直接裁死。
      className="relative flex h-full w-full flex-col items-center overflow-y-auto overflow-x-hidden"
      style={{ backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" }}
      // data-question-id 仅供 E2E 测试脚本核对当前题目正确答案用(题面/选项本身不泄露正确项给玩家,
      // 只是把 questionId 挂在不可见的 DOM 属性上,方便自动化测试对照 generateQuestions 的网络响应)。
      data-question-id={currentQuestion?.questionId ?? ""}
    >
      <style>
        {ISLAND_KEYFRAMES}
        {BOSS_KEYFRAMES}
      </style>

      <div className="sticky top-1 z-40 flex w-full items-center justify-between px-4 md:top-3">
        {/* 按用户反馈:返回应回到"准备好了吗?"待战屏,不直接跳出海盗湾——loadBattle 会把
            started 复位,想真正离开海盗湾点待战屏上的「回岛」按钮即可(S19 起 Sidebar/
            BottomTabBar 已删除),和"lost" 阶段的次级按钮走的是同一套复位路径。 */}
        <button
          type="button"
          onClick={loadBattle}
          className="rounded-full bg-white/85 px-4 py-1 text-sm font-semibold text-land-700 shadow-sm backdrop-blur-sm md:py-1.5"
        >
          ← {t("encounter.back")}
        </button>
        <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-land-700 shadow-sm backdrop-blur-sm">
          {t("battle.title")}
        </span>
      </div>

      {/* 按用户反馈重排:去掉所有卡片外框(白底/红框统统没用)、去掉军团展示、血条精简到只剩
          细条+数字。曾经尝试用 flex-1 让 Boss 舞台吃满剩余高度、把出招区顶到贴底,但那套
          嵌套 flex-1 + min-height:auto 链路反复出问题(排查成本远超收益),已放弃——现在
          Boss/出招区都是普通文档流里按内容自身尺寸排列,不强撑满屏,多余空间就留白。
          移动端(<768px,和 Layout.tsx 的 md: 断点一致)/桌面端 md: 前缀两档尺寸的机制不变
          (S14fix R3 已验证过的一屏不溢出手法)。 */}
      <ShakeBox shakeKey={screenShakeToken} intensity={5} className="flex w-full flex-col">
        <div className="relative flex flex-col items-center gap-1 px-4 pb-2 pt-1 md:gap-2">
          {/* 敌方区:极简血条(只留数字,不要"HP"文字标签——道理同我方区,红色细条本身已经是
              血条的通用视觉语言,不需要额外说明)。alreadyWonToday 时 Boss 血量卡死在 0,
              继续显示这条永远打不动的空血条会被误当成"血条消失了/坏了"(实测复现过),
              换成一枚"今日已获胜"徽章——练习本身照常进行,只是不再假装还在打同一场仗。 */}
          <div className="w-full max-w-xs shrink-0">
            {alreadyWonToday ? (
              <div className="flex items-center justify-center gap-1 rounded-full border-2 border-emerald-600 bg-emerald-50/90 py-0.5 text-[11px] font-bold text-emerald-700 md:text-xs">
                {t("battle.wonTodayBadge")}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-end whitespace-nowrap text-[11px] font-bold text-red-800 md:text-xs">
                  <span>
                    {bossHp} / {bossMaxHp}
                  </span>
                </div>
                <div className="mt-0.5 h-2 w-full overflow-hidden rounded-full border-2 border-land-700 bg-white/70 md:h-3">
                  <motion.div
                    className="h-full bg-red-500"
                    animate={{ width: `${bossMaxHp > 0 ? (bossHp / bossMaxHp) * 100 : 0}%` }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                  />
                </div>
              </>
            )}
          </div>

          {/* Boss 舞台:按用户反馈放弃了 flex-1 撑满剩余空间的做法(那套 min-height:auto 链路
              问题不断,排查成本远超收益)。现在就是普通文档流里的一块,按 BOSS_DISPLAY_H_* 固定
              尺寸显示,不强行占满屏幕——多出来的空间就留白,没有要求页面必须撑满。 */}
          <div className="relative flex flex-col items-center justify-center">
            {(() => {
              const bossDisplayH = isCompact ? BOSS_DISPLAY_H_COMPACT : BOSS_DISPLAY_H_REGULAR;
              const bossDisplayW = Math.round(BOSS_CROP_W * (bossDisplayH / BOSS_CROP_H));
              return (
                <div className="relative flex items-center justify-center" style={{ width: bossDisplayW, height: bossDisplayH }}>
                  <BossSprite attacking={bossAttacking} hitToken={bossHitToken} displayH={bossDisplayH} />
                  <Layer />
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-red-950/40 bg-red-900/90 px-3 py-0.5 text-[11px] font-bold text-white shadow-sm">
                    🏴‍☠️ {t("battle.bossName")}
                  </span>
                </div>
              );
            })()}

            {/* 绝对定位悬浮,不占文档流高度——这段提示的显隐是攻击瞬间(450ms)的高频状态切换,
                之前用普通块元素挂在 flex 流里,每次出现/消失都会改变 Boss 舞台盒子的总高度,
                页面整体高度跟着抖一下、瞬间触发 overflow-auto 滚动条又立刻消失,观感是"画面在抖"。
                改成绝对定位悬浮在舞台盒子内(该盒子已经是 relative),显隐不影响任何布局尺寸。 */}
            {bossAttacking && (
              <PopIn className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-red-500 shadow-sm">
                {t("battle.bossCounterHint")}
              </PopIn>
            )}
          </div>

          {/* 我方状态:❤️ 生命 + 🔥 连击,紧贴在出招区正上方,贴底整体的一部分。 */}
          <div className="flex w-full max-w-xs shrink-0 items-center justify-between">
            <div className="flex items-center gap-1 text-sm md:text-lg">
              {Array.from({ length: BATTLE_CONFIG.HEARTS_MAX }).map((_, i) => (
                <span key={i}>{i < hearts ? "❤️" : "🤍"}</span>
              ))}
            </div>
            <span className="flex items-center gap-1 text-xs font-bold text-amber-600 md:text-sm">
              🔥 ×{combo}
            </span>
          </div>

          {/* 出招区:倒计时 + 重听 + 候选卡,按用户反馈贴底摆放(不再和 Boss 挤在画面中段)。
              候选卡移动端缩尺寸(CandidateButton scale prop)+ gap 收紧的机制沿用 S14fix R3
              已验证过的方案,不重复展开说明。 */}
          <div className="flex shrink-0 flex-col items-center gap-0.5 pb-1 md:gap-2">
            {countdownSeconds !== null ? (
              <CountdownRing
                seconds={countdownSeconds}
                running={countdownRunning && !submitting && !timedOut}
                onTimeout={handleTimeout}
                resetKey={roundIndex}
                size={isCompact ? 44 : 76}
              >
                {soundButton}
              </CountdownRing>
            ) : (
              soundButton
            )}

            {audio.hasError ? (
              <p className="text-xs font-bold text-amber-700">{t("battle.audioRetryHint")}</p>
            ) : (
              audio.autoplayBlocked && <p className="text-xs font-bold text-amber-700">{t("battle.tapToListenHint")}</p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-1 md:gap-6">
              {candidates.map((c) => (
                <CandidateButton
                  key={c.phonemeId}
                  candidate={c}
                  disabled={submitting || phase !== "playing" || timedOut}
                  shakeToken={wrongId === c.phonemeId ? shakeSeq : null}
                  onPick={handlePick}
                  scale={isCompact ? 0.56 : undefined}
                />
              ))}
            </div>
          </div>
        </div>
      </ShakeBox>

      {phase === "won" && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/30 p-4">
          <PopIn>
            <PixelCard accent="#f2c14e" className="w-[360px] max-w-[90vw] p-6 text-center">
              <span className="text-5xl">🏆</span>
              <h2 className="mt-2 text-xl font-bold text-land-700">{t("battle.victoryTitle")}</h2>
              {rewardSummary.length > 0 && (
                <div className="mt-4 text-left">
                  <p className="text-xs font-bold text-land-500">{t("battle.victoryRewardsTitle")}</p>
                  <ul className="mt-1 space-y-1">
                    {rewardSummary.map((r) => (
                      <li key={r.phonemeId} className="flex items-center justify-between text-sm">
                        <span className="font-mono font-bold text-land-700">{r.symbol}</span>
                        {r.blocks > 0 ? (
                          <span className="flex items-center gap-1 font-semibold text-amber-600">
                            <img src={coinUrl} alt="" width={16} height={16} className="pixelated" />+{r.blocks}
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-gray-400">{t("encounter.rewardCapped")}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {firstVictoryBonus && (
                <p className="mt-3 text-sm font-bold text-emerald-600">
                  {t("battle.victoryFirstBonusPrefix")}
                  {firstVictoryBonus.blocks}
                  {t("battle.victoryFirstBonusSuffix")}
                </p>
              )}
              <button
                type="button"
                onClick={loadBattle}
                className="mt-5 w-full rounded-xl bg-primary-500 py-2.5 text-sm font-bold text-white hover:bg-primary-600"
              >
                {t("battle.victoryBackCta")}
              </button>
            </PixelCard>
          </PopIn>
        </div>
      )}

      {phase === "lost" && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/30 p-4">
          <PopIn>
            <PixelCard className="w-[320px] max-w-[90vw] p-6 text-center">
              <span className="text-5xl">🏴‍☠️</span>
              <h2 className="mt-2 text-lg font-bold text-land-700">{t("battle.defeatTitle")}</h2>
              <p className="mt-1 text-sm text-land-500">{t("battle.defeatHint")}</p>
              <button
                type="button"
                onClick={loadBattle}
                className="mt-5 w-full rounded-xl bg-primary-500 py-2.5 text-sm font-bold text-white hover:bg-primary-600"
              >
                {t("battle.retryCta")}
              </button>
              {/* 之前只有"再来一次",没有退出通道——补一个次级按钮。按用户纠正:战斗结束不导航去
                  岛屿,留在海盗湾回到默认的"开始战斗"待战屏(loadBattle 会把 started 复位),
                  想再打就自己点开始,不自动切场景。 */}
              <button
                type="button"
                onClick={loadBattle}
                className="mt-2 w-full rounded-xl bg-white py-2.5 text-sm font-bold text-land-600 ring-1 ring-inset ring-land-300 hover:bg-land-50"
              >
                {t("battle.victoryBackCta")}
              </button>
            </PixelCard>
          </PopIn>
        </div>
      )}

      {phase === "roundsOver" && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/30 p-4">
          <PopIn>
            <PixelCard className="w-[320px] max-w-[90vw] p-6 text-center">
              <span className="text-5xl">⏳</span>
              <h2 className="mt-2 text-lg font-bold text-land-700">{t("battle.roundsOverTitle")}</h2>
              <p className="mt-1 text-sm text-land-500">{t("battle.roundsOverHint")}</p>
              <button
                type="button"
                onClick={loadBattle}
                className="mt-5 w-full rounded-xl bg-primary-500 py-2.5 text-sm font-bold text-white hover:bg-primary-600"
              >
                {t("battle.victoryBackCta")}
              </button>
            </PixelCard>
          </PopIn>
        </div>
      )}
    </div>
  );
}
