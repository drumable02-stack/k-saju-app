import type { Birth } from "./chart";
export type Draft = Omit<Birth, "male"> & { male?: boolean };
const key = "saju.onboarding.draft";
type Storage = {
  getItem: (k: string) => Promise<string | null>;
  setItem: (k: string, v: string) => Promise<void>;
  removeItem: (k: string) => Promise<void>;
};
export function onboarding(storage: Storage) {
  let pending = Promise.resolve();
  function write(task: () => Promise<void>) {
    pending = pending.catch(() => {}).then(task);
    return pending;
  }
  return {
    save: (b: Draft) => write(() => storage.setItem(key, JSON.stringify(b))),
    clear: () => write(() => storage.removeItem(key)),
    async restore(): Promise<Draft | undefined> {
      await pending.catch(() => {});
      const raw = await storage.getItem(key);
      if (!raw) return;
      try {
        const b = JSON.parse(raw);
        if (
          ["name", "date", "time", "zone", "longitude"].every(
            (k) => typeof b[k] === "string",
          ) &&
          ["lunar", "leap", "unknown"].every(
            (k) => typeof b[k] === "boolean",
          ) &&
          (b.male === undefined || typeof b.male === "boolean")
        )
          return b;
      } catch {
        return;
      }
    },
  };
}
