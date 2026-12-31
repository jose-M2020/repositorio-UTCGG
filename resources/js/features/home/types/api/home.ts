export type HomeProject = {
  id: number;
  title: string;
  slug: string;
  description: string;
  career: string | null;
  project_type: string | null;
  /** Year its academic period started; projects without a period have none. */
  year: number | null;
  /** Without one, `cover_url` is a generic image. */
  has_cover: boolean;
  cover_url: string;
  authors: string[];
};

export type HomeStats = {
  projects: number;
  documents: number;
  authors: number;
  careers: number;
};

export type HomeCareer = {
  code: string;
  name: string;
  image: string;
  public_projects_count: number;
};

/** Props of the public home page. */
export type HomePageData = {
  latest: HomeProject[];
  /** Marked by staff, last marked first; empty when there are none. */
  featured: HomeProject[];
  stats: HomeStats;
  careers: HomeCareer[];
  topics: string[];
};
