import { useEffect, useRef, type ReactNode } from 'react';

type RepositoryCreateStepProps = {
  title: string;
  description: string;
  isActive: boolean;
  children: ReactNode;
};

/** Hidden steps stay mounted to keep their searches and loaded lists. */
export const RepositoryCreateStep = ({
  title,
  description,
  isActive,
  children,
}: RepositoryCreateStepProps) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const wasActive = useRef(isActive);

  // Changing step takes keyboard and screen reader users to its start.
  useEffect(() => {
    if (isActive && !wasActive.current) {
      headingRef.current?.focus();
    }

    wasActive.current = isActive;
  }, [isActive]);

  return (
    <section
      className="animate-in space-y-6 duration-200 fade-in motion-reduce:animate-none"
      hidden={!isActive}
    >
      <div className="space-y-1">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="scroll-mt-24 text-lg font-semibold text-foreground outline-none"
        >
          {title}
        </h2>
        <p className="text-sm text-pretty text-muted-foreground">
          {description}
        </p>
      </div>
      {children}
    </section>
  );
};
