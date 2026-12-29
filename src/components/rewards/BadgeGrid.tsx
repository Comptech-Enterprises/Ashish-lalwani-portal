import { Award } from 'lucide-react';
import { chapterStats } from '@/lib/progress';
import { cn } from '@/lib/utils';
import type { ProgressMap, Section } from '@/types/domain';

export function BadgeGrid({ sections, progress }: { sections: Section[]; progress: ProgressMap }) {
  return (
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {sections.map((section) => {
        const { done, total, isComplete } = chapterStats(section, progress);
        return (
          <li key={section.sectionId} className="card flex flex-col items-center p-5 text-center">
            <span
              className={cn(
                'rounded-full p-4',
                isComplete ? 'bg-gold text-text' : 'bg-bg text-muted-foreground',
              )}
            >
              <Award aria-hidden className="size-8" />
            </span>
            <p className="mt-3 flex-1 text-sm font-bold">{section.title}</p>
            <p
              className={cn(
                'mt-2 text-xs',
                isComplete ? 'font-semibold text-gold-ink' : 'text-muted-foreground',
              )}
            >
              {isComplete ? 'Earned' : `${done}/${total} lessons`}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
