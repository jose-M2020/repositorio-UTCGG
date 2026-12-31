import { Head } from '@inertiajs/react';
import { HomeContainer, type HomePageData } from '@/features/home';

const HomePage = (props: HomePageData) => {
  return (
    <>
      <Head title="Inicio" />
      <HomeContainer {...props} />
    </>
  );
};

export default HomePage;
