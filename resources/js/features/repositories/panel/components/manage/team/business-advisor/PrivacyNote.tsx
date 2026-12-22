import { Link } from '@inertiajs/react';
import { show as privacyNotice } from '@/routes/privacy-notice';

export const PrivacyNote = () => (
  <p className="text-xs text-muted-foreground">
    Al registrar datos de contacto aplica el{' '}
    <Link href={privacyNotice.url()} className="underline underline-offset-4">
      aviso de privacidad
    </Link>
    .
  </p>
);
