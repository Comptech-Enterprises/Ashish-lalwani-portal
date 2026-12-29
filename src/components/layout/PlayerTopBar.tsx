'use client';

import { useParams } from 'next/navigation';
import { ProgressRing } from '@/components/course/ProgressRing';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCourse } from '@/hooks/useCourse';
import { useCourseProgress } from '@/hooks/useCourseProgress';
import { courseCounts, coursePercent } from '@/lib/progress';
import { TopBar } from './TopBar';

export function PlayerTopBar() {
  const { courseId } = useParams<{ courseId: string }>();
  const course = useCourse(courseId);
  const progress = useCourseProgress(courseId);
  const counts = course && courseCounts(course, progress);

  return (
    <TopBar wordmarkNameClassName="hidden lg:inline">
      <p className="hidden min-w-0 truncate border-l border-white/20 pl-4 text-sm font-medium sm:block">
        {course?.title}
      </p>
      {course && counts && (
        <DropdownMenu>
          <DropdownMenuTrigger className="ml-auto flex cursor-pointer items-center gap-2 rounded-md text-sm whitespace-nowrap">
            <span className="flex max-[23rem]:hidden">
              <ProgressRing value={counts.done / counts.total} size={30} />
            </span>
            <span className="sr-only sm:not-sr-only">Your progress</span> {counts.done}/
            {counts.total}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem className="justify-center font-semibold">
              {coursePercent(course, progress)}% complete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </TopBar>
  );
}
