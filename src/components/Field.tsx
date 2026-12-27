import { useId } from "react";

export function Field({
  label,
  prefix,
  suffix,
  value,
  placeholder,
  error,
  onChange,
}: {
  label: string;
  prefix?: string;
  suffix?: string;
  value: string;
  placeholder?: string;
  error?: string;
  onChange: (next: string) => void;
}) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="font-medium text-soft">
        {label}
      </label>
      <div
        className={`mt-1.5 flex h-13 items-center gap-2 rounded-[14px] border bg-well px-4 text-lg font-medium focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-(--ring) ${
          error ? "border-loss" : "border-line-strong"
        }`}
      >
        {prefix && <span className="text-soft">{prefix}</span>}
        <input
          id={id}
          className="h-full w-full min-w-0 flex-1 bg-transparent tabular-nums outline-none placeholder:text-soft"
          value={value}
          inputMode="decimal"
          autoComplete="off"
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
        {suffix && <span className="text-soft">{suffix}</span>}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 font-medium text-loss">
          {error}
        </p>
      )}
    </div>
  );
}
