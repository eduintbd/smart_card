import {
  GraduationCap,
  Building,
  Brain,
  Home,
  Shield,
  BarChart3,
  Lightbulb,
  TrendingUp,
  Scale,
  Globe,
  LucideIcon,
} from "lucide-react";

export interface BusinessItem {
  name: string;
  url: string;
  description: string;
  icon: LucideIcon;
  color: string;
  logo?: string; // path to logo image in /logos/
}

export interface ProjectItem {
  name: string;
  url: string;
  description: string;
  icon: LucideIcon;
  color: string;
  logo?: string;
}

export const BUSINESSES: BusinessItem[] = [
  {
    name: "Eduintbd.ai",
    url: "https://eduintbd.ai",
    description: "Education Consultancy",
    icon: GraduationCap,
    color: "#3B82F6",
    logo: "/logos/eduintbd.png",
  },
  {
    name: "The Legal Empire.org",
    url: "https://thelegalempire.org",
    description: "Legal Services",
    icon: Scale,
    color: "#D4A017",
    logo: "/logos/legalempire.png",
  },
  {
    name: "UInsure.ai",
    url: "https://uinsure.ai",
    description: "Insurance AI",
    icon: Shield,
    color: "#3B82F6",
    logo: "/logos/uinsure.png",
  },
  {
    name: "Nash Building Management",
    url: "#",
    description: "Building Management",
    icon: Home,
    color: "#1F2937",
  },
  {
    name: "Team.aibd.ai",
    url: "https://team.aibd.ai",
    description: "AI Solutions Team",
    icon: Brain,
    color: "#10B981",
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    name: "Ekush WML",
    url: "https://ekushwml.com",
    description: "Asset Management Portal",
    icon: BarChart3,
    color: "#F97316",
    logo: "/logos/ekush.png",
  },
  {
    name: "THiNK",
    url: "#",
    description: "Innovation Platform",
    icon: Lightbulb,
    color: "#F97316",
  },
  {
    name: "Herostock.ai",
    url: "https://herostock.ai",
    description: "Fintech Bangladesh",
    icon: TrendingUp,
    color: "#10B981",
  },
];
