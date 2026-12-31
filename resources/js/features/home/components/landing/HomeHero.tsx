import { HomeSearch } from './HomeSearch';

type HomeHeroProps = {
  topics: string[];
};

export const HomeHero = ({ topics }: HomeHeroProps) => {
  return (
    <section className="relative isolate overflow-hidden bg-brand text-brand-foreground">
      {/* Masked instead of overlaid, so it fades into whatever the section color is. */}
      <img
        src="/img/home-hero.webp"
        alt=""
        width={1200}
        height={1560}
        fetchPriority="high"
        className="absolute top-0 right-0 -z-10 h-52 w-full object-cover object-[50%_38%] max-lg:mask-b-from-35% lg:h-full lg:w-3/5 lg:mask-l-from-50%"
      />

      <div className="page-container pt-44 pb-14 lg:pt-28 lg:pb-28">
        <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:max-w-md xl:max-w-lg">
          Explora los proyectos académicos de la universidad
        </h1>
        <p className="mt-4 text-base leading-relaxed text-pretty sm:max-w-md sm:text-lg">
          Integradoras, estadías y proyectos especiales de nuestros estudiantes,
          en acceso abierto.
        </p>

        <div className="mt-8">
          <HomeSearch topics={topics} />
        </div>
      </div>
    </section>
  );
};
