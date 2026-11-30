/**
 * 次の曲への自動遷移を一時的に止めるためのロック。
 * コールv2 のタイミング調整中など、同じ曲を繰り返し聞く操作の間だけ使う。
 */
const holders = new Set<symbol>();

/** ロックを取る。返り値の関数を呼ぶと解除する */
export const acquireAutoAdvanceLock = (): (() => void) => {
  const token = Symbol("auto-advance-lock");
  holders.add(token);
  return () => {
    holders.delete(token);
  };
};

/** 自動遷移が止められているか */
export const isAutoAdvanceLocked = (): boolean => holders.size > 0;
