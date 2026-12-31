import { Link, usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { create as login } from '@/actions/App/Http/Controllers/Auth/AuthenticatedSessionController';
import {
  index as repositories,
  mine,
} from '@/actions/App/Http/Controllers/RepositoryController';

/** Closing banner for any visitor: read without an account, or go to your own work. */
export const AccessBanner = () => {
  const { auth } = usePage().props;

  return (
    <section
      aria-labelledby="access-title"
      className="grid bg-accent text-brand lg:grid-cols-2 dark:text-accent-foreground"
    >
      {/* Out of the flow, so the text and not the photo sets the height. */}
      <div className="relative h-64 sm:h-80 lg:h-auto lg:min-h-[30rem]">
        <img
          src="/img/home-students.webp"
          alt=""
          width={1280}
          height={960}
          loading="lazy"
          className="absolute inset-0 size-full rounded-br-[5rem] object-cover object-[50%_35%] lg:rounded-tr-[8rem] lg:rounded-br-none"
        />
      </div>
      <div className="flex max-w-xl flex-col items-start justify-center px-4 py-14 sm:py-16 lg:px-16 lg:py-20">
        <h2
          id="access-title"
          className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
        >
          Un repositorio abierto a todas las personas
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-pretty">
          Lee los proyectos y descarga sus documentos públicos sin tener una
          cuenta. Si eres parte de la universidad,{' '}
          {auth.user
            ? 'en tu panel encuentras los tuyos.'
            : 'inicia sesión para trabajar en los tuyos.'}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            href={repositories.url()}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-7 font-semibold text-brand-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            Explorar proyectos
            <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
          <Link
            href={auth.user ? mine.url() : login.url()}
            className="inline-flex min-h-12 items-center rounded-sm font-semibold underline decoration-2 underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            {auth.user ? 'Ir a mi panel' : 'Iniciar sesión'}
          </Link>
        </div>
      </div>
    </section>
  );
};
