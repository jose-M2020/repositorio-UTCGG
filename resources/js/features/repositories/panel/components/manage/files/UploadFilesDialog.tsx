import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { store } from '@/actions/App/Http/Controllers/FileController';
import { FileUploadField } from '@/shared/components/form';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui';

export type UploadKind = 'files' | 'images';

/** Cover images allowed per repository (FILE-R7). */
export const MAX_COVER_IMAGES = 5;

type UploadConfig = {
  title: string;
  description: string;
  label: string;
  accept: Record<string, string[]>;
  maxSize: number;
  hint: (maxFiles: number) => string;
};

/** One dialog per kind: documents and cover images upload separately (FILE-R7). */
const UPLOAD_CONFIG: Record<UploadKind, UploadConfig> = {
  files: {
    title: 'Subir documentos',
    description:
      'Los documentos nuevos quedan privados hasta que cambies su visibilidad.',
    label: 'Documentos',
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        ['.docx'],
      'application/zip': ['.zip'],
      'application/vnd.rar': ['.rar'],
      'application/x-rar-compressed': ['.rar'],
    },
    maxSize: 20 * 1024 * 1024,
    hint: () =>
      'PDF, DOC, DOCX, ZIP o RAR. Máximo 5 archivos · 20 MB cada uno.',
  },
  images: {
    title: 'Agregar imágenes de portada',
    description:
      'Se muestran en la galería del resumen y en la página pública. La primera es la portada.',
    label: 'Imágenes',
    accept: {
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/webp': ['.webp'],
    },
    maxSize: 5 * 1024 * 1024,
    hint: (maxFiles) =>
      `PNG, JPG o WebP de 800×450 px o más, hasta 5 MB cada una. Puedes agregar ${maxFiles} más.`,
  },
};

type UploadFilesDialogProps = {
  slug: string;
  kind: UploadKind;
  /** How many files this upload may still take. */
  maxFiles: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const UploadFilesDialog = ({
  slug,
  kind,
  maxFiles,
  open,
  onOpenChange,
}: UploadFilesDialogProps) => {
  const config = UPLOAD_CONFIG[kind];
  const formId = `upload-repository-${kind}`;
  const { data, setData, post, processing, errors, reset, transform } =
    useForm<{
      uploads: File[];
    }>({ uploads: [] });

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      reset();
    }

    onOpenChange(nextOpen);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // The endpoint expects `files` or `images`, depending on the kind.
    transform(({ uploads }) => ({ [kind]: uploads }));

    post(store.url(slug), {
      forceFormData: true,
      preserveScroll: true,
      onSuccess: () => {
        reset();
        onOpenChange(false);
      },
    });
  };

  // Server errors come keyed by the field sent (`images`, `images.0`, …).
  const uploadErrors = Object.entries(errors as Record<string, string>)
    .filter(([key]) => key === kind || key.startsWith(`${kind}.`))
    .map(([, message]) => message);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{config.title}</DialogTitle>
          <DialogDescription>{config.description}</DialogDescription>
        </DialogHeader>

        <form id={formId} onSubmit={handleSubmit} className="min-w-0 space-y-4">
          <FileUploadField
            label={config.label}
            accept={config.accept}
            maxFiles={maxFiles}
            maxSize={config.maxSize}
            files={data.uploads}
            error={uploadErrors.join(' ') || undefined}
            onFilesChange={(nextFiles) => setData('uploads', nextFiles)}
            hint={config.hint(maxFiles)}
          />
        </form>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form={formId}
            disabled={processing || data.uploads.length === 0}
          >
            {processing ? 'Subiendo…' : 'Subir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
