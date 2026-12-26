"use client";

import { useRef } from "react";

/**
 * Answer box for numeric problems. On touch screens it opens the decimal keypad
 * and adds the two keys that keypad lacks for scientific notation.
 */
export function NumberInput({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLInputElement | null>(null);

  const insert = (token: string) => {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    onChange(value.slice(0, start) + token + value.slice(end));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + token.length, start + token.length);
    });
  };

  return (
    <div className="flex min-w-[220px] flex-1 items-center gap-1.5">
      <input
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        inputMode="decimal"
        enterKeyHint="done"
        autoComplete="off"
        aria-label="your numeric answer"
        placeholder="your answer (e.g. 4.25e-2)"
        className="eq w-full min-w-0 flex-1 rounded-lg border border-white/20 bg-black/50 px-3 py-2 text-[16px] text-parchment-50 outline-none transition-colors focus:border-spark-400/70 disabled:opacity-50"
      />
      {[
        { key: "-", label: "−", name: "minus sign" },
        { key: "e", label: "×10ˣ", name: "times ten to the power" },
      ].map((k) => (
        <button
          key={k.key}
          type="button"
          disabled={disabled}
          aria-label={k.name}
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => insert(k.key)}
          className="touch-only eq rounded-lg border border-spark-400/40 bg-black/40 px-2 text-[15px] text-spark-300 disabled:opacity-40"
        >
          {k.label}
        </button>
      ))}
    </div>
  );
}
