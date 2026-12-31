import { router } from '@inertiajs/react';
import { useState } from 'react';
import { updateFeatured } from '@/actions/App/Http/Controllers/RepositoryController';
import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui';
import { cn } from '@/shared/lib/cn';
import type { Repository } from '../../../shared/types';
import { FeaturedStar } from '../FeaturedStar';

type FeatureButtonProps = {
  repository: Repository;
};

/** Adds the project to the featured section of the home page, or removes it. */
export const FeatureButton = ({ repository }: FeatureButtonProps) => {
  const [processing, setProcessing] = useState(false);
  const isFeatured = Boolean(repository.is_featured);
  // Starts with the visible text, so voice control finds the button by it.
  const actionLabel = isFeatured
    ? 'Destacado: quitar de la página de inicio'
    : 'Destacar en la página de inicio';

  const handleClick = () => {
    router.patch(
      updateFeatured.url(repository.slug),
      { featured: !isFeatured },
      {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
      },
    );
  };

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="outline"
            disabled={processing}
            onClick={handleClick}
            aria-label={actionLabel}
            className={cn(
              isFeatured &&
                'border-amber-400 bg-amber-50 text-amber-900 hover:bg-amber-100 hover:text-amber-900 dark:border-amber-600 dark:bg-amber-950 dark:text-amber-100 dark:hover:bg-amber-900 dark:hover:text-amber-100',
            )}
          />
        }
      >
        <FeaturedStar featured={isFeatured} />
        {isFeatured ? 'Destacado' : 'Destacar'}
      </TooltipTrigger>
      <TooltipContent>
        {isFeatured
          ? 'Quitar de los destacados de la página de inicio'
          : 'Mostrar en los destacados de la página de inicio'}
      </TooltipContent>
    </Tooltip>
  );
};
