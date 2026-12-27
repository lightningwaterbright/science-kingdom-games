import { useEffect, useRef, useState } from "react";
import { audio } from "@/game/audio";
import { Heart } from "./Dialogue";

export interface MenuItem {
  label: string;
  hint?: string;
  disabled?: boolean;
}

interface PixelMenuProps {
  items: MenuItem[];
  onSelect: (index: number) => void;
  columns?: number;
  /** disable keyboard capture while e.g. a dialogue is open */
  active?: boolean;
  className?: string;
}

/** Undertale-style menu: heart cursor, arrow keys, Z to confirm, tap to pick. */
export function PixelMenu({ items, onSelect, columns = 1, active = true, className }: PixelMenuProps) {
  const [index, setIndex] = useState(0);
  const ref = useRef({ items, index, onSelect, columns });
  ref.current = { items, index, onSelect, columns };

  useEffect(() => {
    setIndex((i) => Math.min(i, Math.max(0, items.length - 1)));
  }, [items.length]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      const st = ref.current;
      const cols = st.columns;
      const move = (next: number) => {
        let n = next;
        if (n < 0) n = st.items.length - 1;
        if (n >= st.items.length) n = 0;
        if (st.items[n]?.disabled) return;
        setIndex(n);
        audio.play("select");
      };
      const key = e.key.toLowerCase();
      if (["arrowdown", "s"].includes(key)) { e.preventDefault(); move(st.index + cols); }
      else if (["arrowup", "w"].includes(key)) { e.preventDefault(); move(st.index - cols); }
      else if (["arrowright", "d"].includes(key)) { e.preventDefault(); move(st.index + 1); }
      else if (["arrowleft", "a"].includes(key)) { e.preventDefault(); move(st.index - 1); }
      else if (key === "z" || key === "enter" || key === " ") {
        e.preventDefault();
        if (!st.items[st.index]?.disabled) {
          audio.play("confirm");
          st.onSelect(st.index);
        } else audio.play("cancel");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  return (
    <div className={`pmenu cols-${columns} ${className ?? ""}`}>
      {items.map((item, i) => (
        <button
          key={item.label + i}
          type="button"
          className={`pmenu-item ${i === index ? "sel" : ""} ${item.disabled ? "off" : ""}`}
          onPointerEnter={() => !item.disabled && setIndex(i)}
          onClick={() => {
            if (item.disabled) {
              audio.play("cancel");
              return;
            }
            setIndex(i);
            audio.play("confirm");
            onSelect(i);
          }}
        >
          <span className="pmenu-heart">{i === index && <Heart size={11} />}</span>
          <span className="pmenu-label">{item.label}</span>
          {item.hint && <span className="pmenu-hint">{item.hint}</span>}
        </button>
      ))}
    </div>
  );
}
