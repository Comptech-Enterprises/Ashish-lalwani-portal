import type { Metadata } from 'next';
import { MyLearning } from '@/components/course/MyLearning';

export const metadata: Metadata = { title: 'Dashboard' };

export default function DashboardPage() {
  return <MyLearning />;
}
