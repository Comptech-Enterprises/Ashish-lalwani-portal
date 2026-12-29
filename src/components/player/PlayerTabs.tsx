import dynamic from 'next/dynamic';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { CourseDetail } from '@/types/domain';
import { OverviewTab } from './OverviewTab';

const ReviewsTab = dynamic(() => import('./ReviewsTab').then((module) => module.ReviewsTab), {
  loading: () => <p role="status">Loading reviews…</p>,
});

export type PlayerTab = 'content' | 'overview' | 'reviews';

interface PlayerTabsProps {
  course: CourseDetail;
  tab: PlayerTab;
  onTabChange: (tab: PlayerTab) => void;
  /** The course content list, on screens too narrow for the sidebar. */
  content: React.ReactNode;
}

export function PlayerTabs({ course, tab, onTabChange, content }: PlayerTabsProps) {
  const tabs: { value: PlayerTab; label: string }[] = [
    ...(content ? [{ value: 'content' as const, label: 'Course content' }] : []),
    { value: 'overview', label: 'Overview' },
    { value: 'reviews', label: 'Reviews' },
  ];

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => onTabChange(value as PlayerTab)}
      className="px-4 py-4 sm:px-6"
    >
      <TabsList variant="line" className="w-full justify-start gap-2 border-b sm:gap-6">
        {tabs.map(({ value, label }) => (
          <TabsTrigger key={value} value={value} className="flex-none cursor-pointer font-bold">
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {content && <TabsContent value="content">{content}</TabsContent>}
      <TabsContent value="overview" className="max-w-3xl pt-4">
        <OverviewTab course={course} />
      </TabsContent>
      <TabsContent value="reviews" className="max-w-3xl pt-4">
        <ReviewsTab courseId={course.courseId} />
      </TabsContent>
    </Tabs>
  );
}
