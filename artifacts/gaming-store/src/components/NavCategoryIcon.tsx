import { Cpu, Monitor, HardDrive, Wind, Box, Keyboard, Mouse, Headphones, Wifi, Package, Zap, MonitorPlay } from "lucide-react";
import { ComponentType } from "react";

const ICON_MAP: Record<string, ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  cpu: Cpu,
  gpu: Zap,
  anakart: Box,
  ram: Monitor,
  ssd: HardDrive,
  psu: Package,
  kasa: Box,
  cooler: Wind,
  monitor: MonitorPlay,
  keyboard: Keyboard,
  mouse: Mouse,
  headset: Headphones,
  network: Wifi,
  default: Package,
};

interface Props {
  slug: string;
  className?: string;
  color?: string;
}

export function NavCategoryIcon({ slug, className = "h-4 w-4", color }: Props) {
  const Icon = ICON_MAP[slug.toLowerCase()] ?? ICON_MAP.default;
  return <Icon className={className} style={color ? { color } : undefined} />;
}
