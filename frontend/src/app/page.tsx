import { CategorySection } from '@/features/home/components/CategorySection';
import { Hero } from '@/features/home/components/Hero';
import { RecentProducts } from '@/features/home/components/RecentProducts';

export default function HomePage() {
  return (
    <>
      <Hero />

      <CategorySection />

      <RecentProducts />
    </>
  );
}
