import { AccessBanner } from '../components/landing/AccessBanner';
import { CareersSection } from '../components/landing/CareersSection';
import { HomeHero } from '../components/landing/HomeHero';
import { LatestProjects } from '../components/landing/LatestProjects';
import { FeaturedProjects } from '../components/landing/FeaturedProjects';
import { StatsStrip } from '../components/landing/StatsStrip';
import type { HomePageData } from '../types';

export const HomeContainer = ({
  latest,
  featured,
  stats,
  careers,
  topics,
}: HomePageData) => {
  return (
    <main>
      <HomeHero topics={topics} />
      {stats.projects > 0 ? <StatsStrip stats={stats} /> : null}
      {latest.length > 0 ? <LatestProjects projects={latest} /> : null}
      {careers.length > 0 ? <CareersSection careers={careers} /> : null}
      {featured.length > 0 ? <FeaturedProjects projects={featured} /> : null}
      <AccessBanner />
    </main>
  );
};
