// localStorage 读写封装。所有数据逻辑(client/src/services/*)都是对 SaveV1 的同步纯函数,
// 由 client/src/api/* 通过 readSave / updateSave 调用。
import { SAVE_KEY, defaultSave, normalizeSave, type SaveV1 } from "./save-schema";

const CORRUPT_BACKUP_KEY = `${SAVE_KEY}:corrupt`;

/** localStorage 不可用(隐私模式/配额满)时的内存兜底:本会话内仍可用,刷新后丢失。 */
let memory: SaveV1 | null = null;

/** 本机时间的日期键 YYYY-MM-DD(每日重置逻辑统一用它)。 */
export function localDateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function readSave(): SaveV1 {
  let raw: string | null;
  try {
    raw = localStorage.getItem(SAVE_KEY);
  } catch {
    return memory ?? defaultSave();
  }
  if (raw === null) return memory ?? defaultSave();
  try {
    const parsed = normalizeSave(JSON.parse(raw));
    if (parsed) return parsed;
  } catch {
    // 落到下面的损坏处理
  }
  // 损坏/版本不识别:把原文备份到另一个 key(留给人工抢救),然后用全新存档,不白屏。
  try {
    localStorage.setItem(CORRUPT_BACKUP_KEY, raw);
  } catch {
    // ignore
  }
  const fresh = defaultSave();
  writeSave(fresh);
  return fresh;
}

export function writeSave(save: SaveV1): void {
  memory = save;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // 写失败(配额/隐私模式)—— 静默,内存里仍有最新值。
  }
}

/** 读 → 回调里原地修改 → 写回。回调抛错则不写回(整次操作回滚)。 */
export function updateSave<T>(fn: (save: SaveV1) => T): T {
  const save = readSave();
  const result = fn(save);
  writeSave(save);
  return result;
}
