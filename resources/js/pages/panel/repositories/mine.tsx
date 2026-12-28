import { Head } from '@inertiajs/react';
import {
  RepositoriesMineContainer,
  type RepositoriesMineContainerProps,
} from '@/features/repositories';

const RepositoriesMinePage = (props: RepositoriesMineContainerProps) => {
  return (
    <>
      <Head
        title={props.scopes.length > 1 ? 'Repositorios' : 'Mis repositorios'}
      />
      <RepositoriesMineContainer {...props} />
    </>
  );
};

export default RepositoriesMinePage;
