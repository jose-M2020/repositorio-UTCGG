import { useState } from 'react';
import { Check, Copy, Mail, Phone } from 'lucide-react';
import { Button } from '@/shared/components/ui';

type ContactItemProps = {
  type: 'email' | 'phone';
  value: string | null;
  emptyLabel: string;
};

export const ContactItem = ({ type, value, emptyLabel }: ContactItemProps) => {
  const [copied, setCopied] = useState(false);

  if (!value) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {type === 'email' ? (
          <Mail className="size-4 shrink-0" aria-hidden />
        ) : (
          <Phone className="size-4 shrink-0" aria-hidden />
        )}
        <span>{emptyLabel}</span>
      </div>
    );
  }

  const href = type === 'email' ? `mailto:${value}` : `tel:${value.replace(/\s+/g, '')}`;
  const label =
    type === 'email' ? 'Copiar correo electrónico' : 'Copiar teléfono';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex items-center gap-1.5 text-sm">
      {type === 'email' ? (
        <Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      ) : (
        <Phone className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      )}
      <a
        href={href}
        className="text-secondary hover:underline"
      >
        {value}
      </a>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        onClick={handleCopy}
        className="size-7"
      >
        {copied ? (
          <Check className="size-3.5 text-emerald-600" aria-hidden />
        ) : (
          <Copy className="size-3.5" aria-hidden />
        )}
      </Button>
    </div>
  );
};
