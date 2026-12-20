import {
  BrainCircuit,
  Layers,
  Smartphone,
  Cloud,
  ShieldCheck,
  Cpu,
  FlaskConical,
  Network,
} from 'lucide-react';

export function DivisionIcon({
  id,
  className = 'h-5 w-5',
}: {
  id: string;
  className?: string;
}) {
  switch (id) {
    case 'ai':
      return <BrainCircuit className={className} aria-hidden="true" />;
    case 'software':
      return <Layers className={className} aria-hidden="true" />;
    case 'digital':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'cloud':
      return <Cloud className={className} aria-hidden="true" />;
    case 'cyber':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'robotics':
      return <Cpu className={className} aria-hidden="true" />;
    case 'research':
      return <FlaskConical className={className} aria-hidden="true" />;
    case 'systems':
      return <Network className={className} aria-hidden="true" />;
    default:
      return <Layers className={className} aria-hidden="true" />;
  }
}
