import type { ReactNode } from 'react';

type FormSectionProps = {
  title: string;
  description: string;
  children: ReactNode;
};

/** Titled block of the business advisor form. */
export const FormSection = ({
  title,
  description,
  children,
}: FormSectionProps) => (
  <section className="space-y-3 border-t border-border pt-4 first:border-t-0 first:pt-0">
    <div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
    {children}
  </section>
);
