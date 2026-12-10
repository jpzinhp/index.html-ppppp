import {
  AlignLeft, Briefcase, CalendarCheck, CalendarDays, ChartGantt, Clapperboard, ClipboardList, Code2, Component,
  FileSignature, FileText, Film, Globe, GraduationCap, Heading, Image, Layers, Lightbulb, ListChecks, ListTodo,
  MessageSquareText, MessagesSquare, Orbit, Palette, PanelsTopLeft, Quote, RefreshCcw, Rocket, ScanSearch,
  ShoppingBag, Smartphone, Sparkles, Tag, TextQuote, Timer, Video, WandSparkles, Calculator, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  AlignLeft, Briefcase, CalendarCheck, CalendarDays, GanttChart: ChartGantt, Clapperboard, ClipboardList, Code2,
  Component, FileSignature, FileText, Film, Globe, GraduationCap, Heading, Image, Layers, Lightbulb, ListChecks,
  ListTodo, MessageSquareText, MessagesSquare, Orbit, Palette, PanelsTopLeft, Quote, RefreshCcw, Rocket, ScanSearch,
  ShoppingBag, Smartphone, Sparkles, Tag, TextQuote, Timer, Video, Wand2: WandSparkles, Calculator,
};

export function Icon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  const Cmp = ICONS[name] ?? Sparkles;
  return <Cmp className={className} aria-hidden="true" />;
}
