import { useCallback, useEffect, useRef, useState } from "react";

/** Typewriter reveal, with a callback the moment the full string is visible. */
export function useTypewriter(text: string, speed = 45) {
  const [shown, setShown] = useState("");
  const [done, setDone] = useState(false);
  const idx = useRef(0);

  useEffect(() => {
    setShown("");
    setDone(false);
    idx.current = 0;
  }, [text]);

  useEffect(() => {
    if (done) return;
    if (idx.current >= text.length) {
      setDone(true);
      return;
    }
    const id = window.setTimeout(() => {
      idx.current += 1;
      setShown(text.slice(0, idx.current));
    }, speed);
    return () => window.clearTimeout(id);
  }, [shown, text, speed, done]);

  const finish = useCallback(() => {
    idx.current = text.length;
    setShown(text);
    setDone(true);
  }, [text]);

  return { shown, done, finish };
}

type KeyMap = Record<string, (e: KeyboardEvent) => void>;

/** Global keyboard listener that ignores typing inside inputs. */
export function useKeys(map: KeyMap, enabled = true) {
  const ref = useRef(map);
  ref.current = map;
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      const key = e.key;
      const lower = key.toLowerCase();
      const handler = ref.current[key] ?? ref.current[lower];
      if (handler) {
        e.preventDefault();
        handler(e);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
}

export const isConfirm = (key: string) => key === "z" || key === "Z" || key === "Enter" || key === " ";
export const isCancel = (key: string) => key === "x" || key === "X" || key === "Backspace" || key === "Escape";
