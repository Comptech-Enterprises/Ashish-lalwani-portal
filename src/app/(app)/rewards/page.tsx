import type { Metadata } from 'next';
import { RewardsOverview } from '@/components/rewards/RewardsOverview';

export const metadata: Metadata = { title: 'Rewards' };

export default function RewardsPage() {
  return (
    <>
      <h1 className="mb-8 text-4xl sm:text-5xl">
        Your <em>rewards</em>
      </h1>
      <RewardsOverview />
    </>
  );
}
