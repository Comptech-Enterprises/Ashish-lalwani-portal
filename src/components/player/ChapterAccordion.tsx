import { Check } from 'lucide-react';
import { AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { chapterStats } from '@/lib/progress';
import { cn } from '@/lib/utils';
import type { ProgressMap, Section } from '@/types/domain';

interface ChapterAccordionProps {
  section: Section;
  /** Position of the chapter, from 1. */
  number: number;
  progress: ProgressMap;
  children: React.ReactNode;
}

/** One chapter of the course content list. */
export function ChapterAccordion({ section, number, progress, children }: ChapterAccordionProps) {
  const { done, total, totalMinutes, isComplete } = chapterStats(section, progress);

  return (
    <AccordionItem value={section.sectionId} className="border-b border-gold-2/50">
      <AccordionTrigger className="items-center gap-3 rounded-none px-4 py-3 font-sans hover:no-underline">
        <span
          aria-hidden
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-full border border-gold font-heading text-lg font-semibold',
            isComplete ? 'bg-gold text-text' : 'text-gold-ink',
          )}
        >
          {number}
        </span>
        <span className="flex-1">
          <span className="eyebrow block">Section {number}: </span>
          <span className="flex items-center gap-1.5 font-heading text-lg leading-tight font-semibold">
            {section.title}
            {isComplete && (
              <Check aria-label="Section complete" className="size-4 shrink-0 text-gold-ink" />
            )}
          </span>
          <span className="block text-xs font-normal text-muted-foreground">
            {done} / {total} | {totalMinutes}min
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="pb-1 [&_a]:no-underline">
        <ul>{children}</ul>
      </AccordionContent>
    </AccordionItem>
  );
}
