import type { Repository } from '../../../../shared/types';
import { RepositoryFilesPanel } from './RepositoryFilesPanel';

type FilesTabProps = {
  repository: Repository;
  uploadOpen: boolean;
  onUploadOpenChange: (open: boolean) => void;
};

export const FilesTab = ({
  repository,
  uploadOpen,
  onUploadOpenChange,
}: FilesTabProps) => {
  return (
    <RepositoryFilesPanel
      slug={repository.slug}
      files={repository.files}
      images={repository.images}
      imageUrls={repository.image_urls}
      uploadOpen={uploadOpen}
      onUploadOpenChange={onUploadOpenChange}
    />
  );
};
