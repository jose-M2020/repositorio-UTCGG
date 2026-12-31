import { Form, Link } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { index } from '@/actions/App/Http/Controllers/RepositoryController';
import { Button, Input } from '@/shared/components/ui';

type HomeSearchProps = {
  topics: string[];
};

export const HomeSearch = ({ topics }: HomeSearchProps) => {
  return (
    <div className="max-w-2xl">
      <Form
        {...index.form()}
        role="search"
        className="rounded-xl border border-white/30 bg-white/15 p-1.5 shadow-lg backdrop-blur-lg has-[input:focus-visible]:border-white has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-white"
      >
        {({ processing }) => (
          <div className="flex items-center gap-1.5">
            <label htmlFor="home-search" className="sr-only">
              Buscar proyectos por tema, título, autor o palabra clave
            </label>
            <Input
              id="home-search"
              type="search"
              name="query"
              autoComplete="off"
              enterKeyHint="search"
              placeholder="Tema, título, autor o palabra clave"
              className="h-11 border-0 px-3 text-base text-ellipsis text-white placeholder:text-white focus-visible:ring-0 sm:px-4 md:text-base dark:bg-transparent"
            />
            <Button
              type="submit"
              disabled={processing}
              className="h-11 min-w-11 bg-brand-foreground px-3 text-base text-brand hover:bg-accent hover:text-brand focus-visible:ring-white sm:px-5"
            >
              <Search className="size-5" aria-hidden="true" />
              <span className="max-sm:sr-only">Buscar</span>
            </Button>
          </div>
        )}
      </Form>

      {topics.length > 0 ? (
        <nav
          aria-label="Temas frecuentes"
          className="mt-3 flex flex-wrap items-center gap-x-4 px-1 text-sm"
        >
          <span aria-hidden="true">Temas frecuentes:</span>
          {topics.map((topic) => (
            <Link
              key={topic}
              href={index.url({ query: { query: topic } })}
              className="inline-flex min-h-9 items-center rounded-sm font-medium underline decoration-white/50 underline-offset-4 hover:decoration-white focus-visible:outline-2 focus-visible:outline-white"
            >
              {topic}
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
};
