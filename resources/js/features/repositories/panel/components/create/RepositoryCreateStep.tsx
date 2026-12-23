import type { ReactNode } from 'react';

type RepositoryCreateStepProps = {
  title: string;
  description: string;
  isActive: boolean;
  children: ReactNode;
};

/** Hidden steps stay mounted so their fields are sent with the form. */
export const RepositoryCreateStep = ({
  title,
  description,
  isActive,
  children,
}: RepositoryCreateStepProps) => (
  <section
    className="animate-in space-y-6 duration-300 fade-in slide-in-from-right-2"
    aria-hidden={!isActive}
    hidden={!isActive}
  >
    <div>
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <p className="text-[0.8rem] text-muted-foreground">{description}</p>
    </div>
    {children}
  </section>
);
