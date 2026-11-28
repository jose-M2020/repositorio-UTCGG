import { Head, usePage } from '@inertiajs/react';
import { AcademicCalendarContainer } from '@/features/academic-calendar';
import type { AcademicCalendarPayload } from '@/features/academic-calendar';

type PageProps = {
  calendar: AcademicCalendarPayload;
  filters: {
    from_sequence: number;
    to_sequence: number;
    career_ids: number[];
    education_level_id: number | null;
  };
  educationLevels: Array<{ id: number; code: string; name: string }>;
  careers: Array<{ id: number; code: string; name: string }>;
};

const AcademicCalendarPage = () => {
  const { calendar, filters, educationLevels, careers } = usePage<PageProps>().props;

  return (
    <>
      <Head title="Calendario académico" />
      <AcademicCalendarContainer
        calendar={calendar}
        filters={filters}
        educationLevels={educationLevels}
        careers={careers}
      />
    </>
  );
};

export default AcademicCalendarPage;