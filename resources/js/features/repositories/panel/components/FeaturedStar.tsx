import { Star } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

type FeaturedStarProps = {
  featured: boolean;
  className?: string;
};

/** Filled in amber when the project is featured, just the outline otherwise. */
export const FeaturedStar = ({ featured, className }: FeaturedStarProps) => (
  <Star
    aria-hidden="true"
    className={cn(featured && 'fill-amber-400 text-amber-600', className)}
  />
);
