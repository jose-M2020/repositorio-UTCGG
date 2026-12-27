import { router } from '@inertiajs/react';
import { useState } from 'react';
import { cn } from 'cn';
import {
  Download,
  Eye,
  File,
  FileArchive,
  FileText,
  Globe,
  ImageIcon,
  Lock,
  MoreHorizontal,
  Plus,
  Upload,
} from 'lucide-react';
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
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui';
import type { RepositoryFileItem } from '../../../../shared/types';
import { ConfirmSubmitDialog } from '../ConfirmSubmitButton';
import {
  MAX_COVER_IMAGES,
  UploadFilesDialog,
  type UploadKind,
} from './UploadFilesDialog';

type RepositoryFilesPanelProps = {
  slug: string;
  files: RepositoryFileItem[];
  images: string[];
  imageUrls?: string[];
  isPublic: boolean;
  canManage: boolean;
  /** Without it, the list only brings public files. */
  canViewPrivate: boolean;
  /** Which upload dialog is open; controlled from outside when given. */
  uploadKind?: UploadKind | null;
  onUploadKindChange?: (kind: UploadKind | null) => void;
};

const fileIcon = (fileType: string) => {
  if (fileType === 'pdf' || fileType === 'doc' || fileType === 'docx') {
    return FileText;
  }

  if (fileType === 'zip' || fileType === 'rar') {
    return FileArchive;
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
  isPublic,
  canManage,
  canViewPrivate,
  uploadKind,
  onUploadKindChange,
}: RepositoryFilesPanelProps) => {
  const [internalUploadKind, setInternalUploadKind] = useState<UploadKind | null>(null);
  const openKind = uploadKind === undefined ? internalUploadKind : uploadKind;
  const setOpenKind = onUploadKindChange ?? setInternalUploadKind;
  const remainingImages = Math.max(MAX_COVER_IMAGES - images.length, 0);
  // A public repository must keep at least one cover (FILE-R8).
  const coverLocked = isPublic && images.length === 1;
  const [previewId, setPreviewId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RepositoryFileItem | null>(null);
  const preview = files.find((file) => file.id === previewId && file.url);
  const publicCount = files.filter((file) => file.is_public).length;
  const privateCount = files.length - publicCount;

  const handleToggleVisibility = (file: RepositoryFileItem) => {
    router.put(
      update.url([slug, file.id]),
      { is_public: file.is_public ? 0 : 1 },
      { preserveScroll: true },
    );
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-medium text-foreground">
            {files.length === 1 ? '1 documento' : `${files.length} documentos`}
            <span className="text-muted-foreground">
              {' '}
              {canViewPrivate
                ? `· ${publicCount} públicos · ${privateCount} privados`
                : '· solo se muestran los públicos'}
            </span>
          </p>
          {canManage ? (
            <p className="text-xs text-muted-foreground">
              Los archivos nuevos se suben como privados. PDF, DOC, DOCX, ZIP o
              RAR (hasta 5 por carga, 20 MB c/u).
            </p>
          ) : null}
        </div>
        {canManage ? (
          <Button type="button" onClick={() => setOpenKind('files')}>
            <Upload aria-hidden="true" />
            Subir archivo
          </Button>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Documentos</CardTitle>
          <CardDescription>
            Entregables y documentación académica del repositorio.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {files.length === 0 ? (
            <Empty className="border border-border bg-muted/30">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FileText />
                </EmptyMedia>
                <EmptyTitle>No hay documentos cargados</EmptyTitle>
                {canManage ? (
                  <EmptyDescription>
                    Sube al menos un documento para completar el repositorio.
                  </EmptyDescription>
                ) : null}
              </EmptyHeader>
              {canManage ? (
                <EmptyContent>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setOpenKind('files')}
                  >
                    <Upload aria-hidden="true" />
                    Subir archivo
                  </Button>
                </EmptyContent>
              ) : null}
            </Empty>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {files.map((file) => {
                const Icon = fileIcon(file.file_type);
                const canPreview =
                  file.file_type === 'pdf' && Boolean(file.url);

                return (
                  <li
                    key={file.id}
                    className="flex items-center gap-3 px-3 py-3"
                  >
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/40 text-primary">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {file.original_name}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="uppercase">
                          {file.file_type}
                        </Badge>
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          {file.is_public ? (
                            <Globe
                              className="size-3 text-primary"
                              aria-hidden="true"
                            />
                          ) : (
                            <Lock className="size-3" aria-hidden="true" />
                          )}
                          {file.is_public
                            ? 'Público · visible en el catálogo'
                            : 'Privado · solo miembros y asesores'}
                        </span>
                      </div>
                    </div>

                    <div className="hidden items-center gap-1 md:flex">
                      {canPreview ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setPreviewId(file.id)}
                        >
                          <Eye aria-hidden="true" />
                          Vista previa
                        </Button>
                      ) : null}
                      {canManage ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => handleToggleVisibility(file)}
                        >
                          {file.is_public ? (
                            <Lock aria-hidden="true" />
                          ) : (
                            <Globe aria-hidden="true" />
                          )}
                          {file.is_public ? 'Hacer privado' : 'Hacer público'}
                        </Button>
                      ) : null}
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Descargar ${file.original_name}`}
                        render={<a href={download.url(file.id)} />}
                      >
                        <Download aria-hidden="true" />
                      </Button>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className={cn(
                              'min-h-11 min-w-11 md:min-h-8 md:min-w-8',
                              // Every action is already visible from md up.
                              !canManage && 'md:hidden',
                            )}
                            aria-label={`Más acciones de ${file.original_name}`}
                          />
                        }
                      >
                        <MoreHorizontal aria-hidden="true" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="md:hidden"
                          render={<a href={download.url(file.id)} />}
                        >
                          Descargar
                        </DropdownMenuItem>
                        {canPreview ? (
                          <DropdownMenuItem
                            className="md:hidden"
                            onClick={() => setPreviewId(file.id)}
                          >
                            Vista previa
                          </DropdownMenuItem>
                        ) : null}
                        {canManage ? (
                          <>
                            <DropdownMenuItem
                              className="md:hidden"
                              onClick={() => handleToggleVisibility(file)}
                            >
                              {file.is_public
                                ? 'Hacer privado'
                                : 'Hacer público'}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="md:hidden" />
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => setDeleteTarget(file)}
                            >
                              Eliminar
                            </DropdownMenuItem>
                          </>
                        ) : null}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Imágenes de portada
            <Badge variant="outline" className="tabular-nums">
              {images.length}/{MAX_COVER_IMAGES}
            </Badge>
          </CardTitle>
          <CardDescription>
            Se muestran en la galería del resumen y en la página pública. PNG,
            JPG, SVG o WebP (5 MB c/u).
          </CardDescription>
          {canManage ? (
            <CardAction>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <span
                      className="inline-flex"
                      tabIndex={remainingImages === 0 ? 0 : -1}
                    />
                  }
                >
                  <Button
                    type="button"
                    size="sm"
                    disabled={remainingImages === 0}
                    aria-label="Agregar imágenes de portada"
                    onClick={() => setOpenKind('images')}
                  >
                    <Plus aria-hidden="true" />
                    Agregar
                  </Button>
                </TooltipTrigger>
                {remainingImages === 0 ? (
                  <TooltipContent>
                    Ya tiene las {MAX_COVER_IMAGES} imágenes permitidas. Quita una
                    para agregar otra.
                  </TooltipContent>
                ) : null}
              </Tooltip>
            </CardAction>
          ) : null}
        </CardHeader>
        <CardContent>
          {images.length === 0 ? (
            <Empty className="border border-border bg-muted/30">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ImageIcon />
                </EmptyMedia>
                <EmptyTitle>Sin imágenes de portada</EmptyTitle>
                {canManage ? (
                  <EmptyDescription>
                    Agrega al menos una para poder hacer público el repositorio.
                    La primera será la portada.
                  </EmptyDescription>
                ) : null}
              </EmptyHeader>
            </Empty>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {images.map((path, index) => (
                <li
                  key={`${path}-${index}`}
                  className="group relative overflow-hidden rounded-lg border border-border bg-muted"
                >
                  <img
                    src={imageUrls[index] || '/img/no-image.jpg'}
                    alt={`Imagen ${index + 1}`}
                    className="aspect-video w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-2 border-t border-border bg-card px-2 py-1.5">
                    <span className="text-xs text-muted-foreground">
                      {index === 0 ? 'Portada' : `Imagen ${index + 1}`}
                    </span>
                    {!canManage ? null : coverLocked ? (
                      <span className="text-xs text-muted-foreground">
                        Requerida al ser público
                      </span>
                    ) : (
                      <ConfirmDeleteButton
                        form={destroyImage.form([slug, index])}
                        itemLabel={`imagen ${index + 1}`}
                        triggerLabel="Quitar"
                        triggerSize="sm"
                        triggerVariant="ghost"
                      />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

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
            <DialogTitle>
              {preview?.original_name ?? 'Vista previa'}
            </DialogTitle>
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

      {canManage ? (
        <UploadFilesDialog
          slug={slug}
          kind="files"
          maxFiles={5}
          open={openKind === 'files'}
          onOpenChange={(open) => setOpenKind(open ? 'files' : null)}
        />
      ) : null}

      {canManage ? (
        <UploadFilesDialog
          slug={slug}
          kind="images"
          maxFiles={remainingImages}
          open={openKind === 'images'}
          onOpenChange={(open) => setOpenKind(open ? 'images' : null)}
        />
      ) : null}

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
