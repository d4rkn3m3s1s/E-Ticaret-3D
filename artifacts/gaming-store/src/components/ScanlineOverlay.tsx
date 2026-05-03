export function ScanlineOverlay({ opacity = 0.015 }: { opacity?: number }) {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[9999] mix-blend-overlay"
      style={{
        backgroundImage: `repeating-linear-gradient(0deg, rgba(0,0,0,${opacity}) 0px, rgba(0,0,0,${opacity}) 1px, transparent 1px, transparent 2px)`,
        backgroundSize: "100% 2px",
      }}
    />
  );
}
