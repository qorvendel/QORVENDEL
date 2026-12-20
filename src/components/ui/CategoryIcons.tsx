import {
  Briefcase,
  Building2,
  CloudCog,
  Compass,
  Cpu,
  Gem,
  Globe,
  Globe2,
  Scale,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  Workflow,
} from 'lucide-react';

export function ValueIcon({
  name,
  className = 'h-4 w-4',
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case 'Excellence':
      return <Gem className={className} aria-hidden="true" />;
    case 'Innovation':
      return <Compass className={className} aria-hidden="true" />;
    case 'Integrity':
      return <Scale className={className} aria-hidden="true" />;
    case 'Security':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'Customer Focus':
      return <Target className={className} aria-hidden="true" />;
    case 'Global Collaboration':
      return <Globe2 className={className} aria-hidden="true" />;
    default:
      return <Gem className={className} aria-hidden="true" />;
  }
}

export function ServiceIcon({
  id,
  className = 'h-5 w-5',
}: {
  id: string;
  className?: string;
}) {
  switch (id) {
    case 'client-projects':
      return <Briefcase className={className} aria-hidden="true" />;
    case 'web-development':
      return <Globe className={className} aria-hidden="true" />;
    case 'mobile-app-development':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'ai-integration':
      return <Cpu className={className} aria-hidden="true" />;
    default:
      return <Briefcase className={className} aria-hidden="true" />;
  }
}

export function ProductCategoryIcon({
  id,
  className = 'h-5 w-5',
}: {
  id: string;
  className?: string;
}) {
  switch (id) {
    case 'ai-powered-tools':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'business-software':
      return <Workflow className={className} aria-hidden="true" />;
    case 'saas-platforms':
      return <CloudCog className={className} aria-hidden="true" />;
    case 'enterprise-solutions':
      return <Building2 className={className} aria-hidden="true" />;
    default:
      return <Workflow className={className} aria-hidden="true" />;
  }
}
