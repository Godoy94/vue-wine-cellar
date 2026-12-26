import { ref, watch, type Ref } from "vue";

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useLocalStorage<T>(key: string, fallback: T): Ref<T> {
  const state = ref(readStorage(key, fallback)) as Ref<T>;
  watch(
    state,
    (value) => {
      try {
        globalThis.localStorage?.setItem(key, JSON.stringify(value));
      } catch {
        // armazenamento indisponível
      }
    },
    { deep: true },
  );
  return state;
}
