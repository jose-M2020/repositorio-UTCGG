import { Head, setLayoutProps } from '@inertiajs/react';
import {
  CareerCurriculaIndexContainer,
  type CareerCurriculaIndexProps,
} from '@/features/curricula';
import { index as careersIndex } from '@/routes/careers';

const CareerCurriculaIndexPage = ({
  career,
  curricula,
  educationLevels,
  projectTypes,
}: CareerCurriculaIndexProps) => {
  const pageTitle = `Planes — ${career.code}`;

  setLayoutProps({
    breadcrumbs: [
      { label: 'Carreras', href: careersIndex.url() },
      { label: career.code },
      { label: 'Planes de estudio' },
    ],
  });

  return (
    <>
      <Head title={pageTitle} />
      <CareerCurriculaIndexContainer
        career={career}
        curricula={curricula}
        educationLevels={educationLevels}
        projectTypes={projectTypes}
      />
    </>
  );
};

export default CareerCurriculaIndexPage;
