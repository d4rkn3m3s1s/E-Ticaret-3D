interface Props {
  text: string;
  query: string;
  highlightColor?: string;
}

export function SearchHighlight({ text, query, highlightColor = "#00ff41" }: Props) {
  if (!query.trim()) return <span>{text}</span>;
  const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
  return (
    <span>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase()
          ? <mark key={i} style={{ background: highlightColor + "25", color: highlightColor, borderRadius: "1px" }}>{part}</mark>
          : <span key={i}>{part}</span>
      )}
    </span>
  );
}
