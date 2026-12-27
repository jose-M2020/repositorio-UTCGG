import type { Repository } from '../../../../shared/types';
import { RepositoryFilesPanel } from './RepositoryFilesPanel';
import type { UploadKind } from './UploadFilesDialog';

type FilesTabProps = {
  repository: Repository;
  uploadKind: UploadKind | null;
  onUploadKindChange: (kind: UploadKind | null) => void;
};

export const FilesTab = ({
  repository,
  uploadKind,
  onUploadKindChange,
}: FilesTabProps) => {
  return (
    <RepositoryFilesPanel
      slug={repository.slug}
      files={repository.files}
      images={repository.images}
      imageUrls={repository.image_urls}
      isPublic={repository.is_public}
      canManage={Boolean(repository.can_manage)}
      canViewPrivate={Boolean(repository.can_view_private_files)}
      uploadKind={uploadKind}
      onUploadKindChange={onUploadKindChange}
    />
  );
};
