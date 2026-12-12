// 全エンティティ共通のスケジューラ。setIntervalを個別に張らず、
// 10ms周期の単一タイマーで登録タスクを回す。
type Task = {
  ms: number;
  next: number;
  fn: () => void;
  cancelled: boolean;
};

const tasks = new Set<Task>();
let timer: ReturnType<typeof setInterval> | undefined;

function ensureTimer() {
  if (timer !== undefined) return;
  timer = setInterval(() => {
    const now = Date.now();
    for (const task of [...tasks]) {
      if (task.cancelled) {
        tasks.delete(task);
        continue;
      }
      if (now >= task.next) {
        // 周期を維持する (現在基準にすると10msポーリング分だけ
        // 毎回遅れて、画面間で弾の進行速度がずれる)。
        // 大きく遅れた場合は追いつかず現在基準に戻す。
        task.next += task.ms;
        if (task.next <= now) task.next = now + task.ms;
        try {
          task.fn();
        } catch (e) {
          console.error("tick task error", e);
        }
      }
    }
    if (tasks.size === 0 && timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
  }, 10);
}

// ms周期でfnを呼ぶ。戻り値はキャンセル関数。
export function every(ms: number, fn: () => void): () => void {
  const task: Task = { ms, next: Date.now() + ms, fn, cancelled: false };
  tasks.add(task);
  ensureTimer();
  return () => {
    task.cancelled = true;
    tasks.delete(task);
  };
}
