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

type UploadFilesDialogProps = {
  slug: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const UploadFilesDialog = ({
  slug,
  open,
  onOpenChange,
}: UploadFilesDialogProps) => {
  const { data, setData, post, processing, errors, reset } = useForm<{
    files: File[];
    images: File[];
  }>({
    files: [],
    images: [],
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      reset();
    }

    onOpenChange(nextOpen);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    post(store.url(slug), {
      forceFormData: true,
      preserveScroll: true,
      onSuccess: () => {
        reset();
        onOpenChange(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Subir archivos</DialogTitle>
          <DialogDescription>
            Los documentos nuevos quedan privados hasta que cambies su
            visibilidad.
          </DialogDescription>
        </DialogHeader>

        <form
          id="upload-repository-files"
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <FileUploadField
            label="Documentos"
            accept={{
              'application/pdf': ['.pdf'],
              'application/msword': ['.doc'],
              'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
                ['.docx'],
              'application/zip': ['.zip'],
              'application/vnd.rar': ['.rar'],
              'application/x-rar-compressed': ['.rar'],
            }}
            maxFiles={5}
            maxSize={20 * 1024 * 1024}
            files={data.files}
            error={errors.files}
            onFilesChange={(nextFiles) => setData('files', nextFiles)}
            hint="PDF, DOC, DOCX, ZIP o RAR. Máximo 5 archivos · 20 MB cada uno."
          />

          <FileUploadField
            label="Imágenes (opcional)"
            accept={{
              'image/png': ['.png'],
              'image/jpeg': ['.jpg', '.jpeg'],
              'image/svg+xml': ['.svg'],
              'image/webp': ['.webp'],
            }}
            maxFiles={5}
            maxSize={5 * 1024 * 1024}
            files={data.images}
            error={errors.images}
            onFilesChange={(nextFiles) => setData('images', nextFiles)}
            hint="PNG, JPG, SVG o WebP. Máximo 5 imágenes · 5 MB cada una."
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
            form="upload-repository-files"
            disabled={processing || data.files.length === 0}
          >
            {processing ? 'Subiendo…' : 'Subir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
