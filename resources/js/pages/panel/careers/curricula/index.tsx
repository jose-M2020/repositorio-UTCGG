import { Head } from '@inertiajs/react';
import {
  CareerCurriculaIndexContainer,
  type CareerCurriculaIndexProps,
} from '@/features/curricula';

const CareerCurriculaIndexPage = ({
  career,
  curricula,
  educationLevels,
  projectTypes,
}: CareerCurriculaIndexProps) => {
  const pageTitle = `Planes — ${career.code}`;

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