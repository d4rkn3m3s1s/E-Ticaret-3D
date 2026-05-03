import { useRef, useEffect } from "react";

interface Props {
  src?: string;
  opacity?: number;
  overlay?: string;
  className?: string;
}

export function VideoBackground({ src, opacity = 0.15, overlay = "rgba(0,0,0,0.7)", className = "" }: Props) {
  const vidRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = vidRef.current;
    if (!v) return;
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.play().catch(() => {});
  }, [src]);

  if (!src) return null;

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      <video ref={vidRef} src={src} className="w-full h-full object-cover" style={{ opacity }} />
      <div className="absolute inset-0" style={{ background: overlay }} />
    </div>
  );
}
