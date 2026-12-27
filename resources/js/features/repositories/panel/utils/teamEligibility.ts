type TeamEligibility = {
  openTeam?: boolean;
  hasPeriod: boolean;
  /** Careers allowed when the team is not open, as read after "de". */
  careers: string;
};

/** Who can join a team, in words; the server applies the same rules. */
export const teamEligibility = ({
  openTeam = false,
  hasPeriod,
  careers,
}: TeamEligibility): string => {
  if (openTeam) {
    return `Alumnos activos de cualquier carrera y cuatrimestre${
      hasPeriod ? ', inscritos en el mismo periodo' : ''
    }`;
  }

  return `Alumnos activos de ${careers}${
    hasPeriod ? ', del mismo cuatrimestre e inscritos en el mismo periodo' : ''
  }`;
};
