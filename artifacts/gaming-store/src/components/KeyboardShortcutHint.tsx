interface Props {
  keys: string[];
  label?: string;
}

export function KeyboardShortcutHint({ keys, label }: Props) {
  return (
    <span className="inline-flex items-center gap-1">
      {label && <span className="text-[7px] font-mono text-white/15 mr-0.5">{label}</span>}
      {keys.map((k, i) => (
        <span key={i}>
          <kbd className="inline-flex items-center justify-center px-1 py-0.5 min-w-[18px] h-4 border border-white/12 bg-white/4 text-[7px] font-mono text-white/25 rounded-sm">
            {k}
          </kbd>
          {i < keys.length - 1 && <span className="text-white/10 text-[8px] mx-0.5">+</span>}
        </span>
      ))}
    </span>
  );
}
