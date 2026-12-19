import { router } from '@inertiajs/react';
import { useState } from 'react';
import { File, FileText, ImageIcon, MoreHorizontal, Upload } from 'lucide-react';
import {
  destroy,
  destroyImage,
  download,
  update,
} from '@/actions/App/Http/Controllers/FileController';
import { ConfirmDeleteButton } from '@/shared/components/ConfirmDeleteButton';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui';
import type { RepositoryFileItem } from '../../../../shared/types';
import { ConfirmSubmitDialog } from '../ConfirmSubmitButton';
import { UploadFilesDialog } from './UploadFilesDialog';

type RepositoryFilesPanelProps = {
  slug: string;
  files: RepositoryFileItem[];
  images: string[];
  imageUrls?: string[];
  uploadOpen?: boolean;
  onUploadOpenChange?: (open: boolean) => void;
};

const fileIcon = (fileType: string) => {
  if (fileType === 'pdf') {
    return FileText;
  }

  if (fileType.startsWith('image')) {
    return ImageIcon;
  }

  return File;
};

export const RepositoryFilesPanel = ({
  slug,
  files,
  images,
  imageUrls = [],
  uploadOpen,
  onUploadOpenChange,
}: RepositoryFilesPanelProps) => {
  const [internalUploadOpen, setInternalUploadOpen] = useState(false);
  const isUploadOpen = uploadOpen ?? internalUploadOpen;
  const handleUploadOpenChange = onUploadOpenChange ?? setInternalUploadOpen;
  const [previewId, setPreviewId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RepositoryFileItem | null>(null);
  const preview = files.find((file) => file.id === previewId && file.url);

  const handleToggleVisibility = (file: RepositoryFileItem) => {
    router.put(
      update.url([slug, file.id]),
      { is_public: file.is_public ? 0 : 1 },
      { preserveScroll: true },
    );
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-foreground">Documentos</h2>
        <Button type="button" className="min-h-11" onClick={() => handleUploadOpenChange(true)}>
          <Upload aria-hidden="true" />
          Subir archivo
        </Button>
      </header>

      {files.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-border px-3 py-2">
          <p className="text-sm text-muted-foreground">No hay documentos cargados.</p>
          <Button type="button" size="sm" className="min-h-11" onClick={() => handleUploadOpenChange(true)}>
            Subir archivo
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border">
          {files.map((file) => {
            const Icon = fileIcon(file.file_type);
            const isPreviewOpen = previewId === file.id;

            return (
              <li key={file.id} className="px-3 py-3">
                <div className="flex items-center gap-3">
                  <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{file.original_name}</p>
                    <Badge variant="outline" className="mt-1">
                      {file.is_public ? 'Público' : 'Privado'}
                    </Badge>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="min-h-11 min-w-11"
                          aria-label={`Acciones de ${file.original_name}`}
                        />
                      }
                    >
                      <MoreHorizontal aria-hidden="true" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem render={<a href={download.url(file.id)} />}>
                        Descargar
                      </DropdownMenuItem>
                      {file.file_type === 'pdf' && file.url ? (
                        <DropdownMenuItem
                          onClick={() =>
                            setPreviewId((current) => (current === file.id ? null : file.id))
                          }
                        >
                          {isPreviewOpen ? 'Ocultar vista previa' : 'Vista previa'}
                        </DropdownMenuItem>
                      ) : null}
                      <DropdownMenuItem onClick={() => handleToggleVisibility(file)}>
                        {file.is_public ? 'Hacer privado' : 'Hacer público'}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => setDeleteTarget(file)}
                      >
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog
        open={Boolean(preview?.url)}
        onOpenChange={(open) => {
          if (!open) {
            setPreviewId(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{preview?.original_name ?? 'Vista previa'}</DialogTitle>
          </DialogHeader>
          {preview?.url ? (
            <iframe
              title={preview.original_name}
              src={preview.url}
              className="h-[70vh] w-full rounded-lg border border-border bg-background"
            />
          ) : null}
        </DialogContent>
      </Dialog>

      {images.length > 0 ? (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground">Imágenes</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {images.map((path, index) => (
              <li
                key={`${path}-${index}`}
                className="overflow-hidden rounded-lg border border-border"
              >
                <img
                  src={imageUrls[index] || '/img/no-image.jpg'}
                  alt={`Imagen ${index + 1}`}
                  className="h-40 w-full object-cover"
                />
                <div className="flex justify-end p-2">
                  <ConfirmDeleteButton
                    form={destroyImage.form([slug, index])}
                    itemLabel={`imagen ${index + 1}`}
                    triggerLabel="Quitar"
                    triggerSize="sm"
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <UploadFilesDialog
        slug={slug}
        open={isUploadOpen}
        onOpenChange={handleUploadOpenChange}
      />

      <ConfirmSubmitDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
          }
        }}
        form={destroy.form([slug, deleteTarget?.id ?? 0])}
        title={
          deleteTarget
            ? `¿Eliminar ${deleteTarget.original_name}?`
            : '¿Eliminar archivo?'
        }
        description="Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
      />
    </section>
  );
};
