<?php

namespace App\Http\Controllers;

use App\Http\Middleware\AuthorizeMember;
use App\Http\Requests\StoreRepositoryFilesRequest;
use App\Http\Requests\UpdateRepositoryFileRequest;
use App\Models\File;
use App\Models\Repository;
use App\Services\Repositories\RepositoryAccess;
use App\Support\Permissions;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class FileController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth', except: ['download']),
            new Middleware(Permissions::ability(Permissions::FILES_CREATE), only: ['create', 'store']),
            new Middleware(Permissions::ability(Permissions::FILES_EDIT), only: ['update']),
            new Middleware(Permissions::ability(Permissions::FILES_DESTROY), only: ['destroy', 'destroyImage']),
            new Middleware(AuthorizeMember::class, only: ['create', 'store', 'update', 'destroy', 'destroyImage']),
        ];
    }

    public function create(Repository $repository): Response
    {
        return Inertia::render('panel/files/create', [
            'repository' => [
                'id' => $repository->id,
                'title' => $repository->title,
                'slug' => $repository->slug,
            ],
        ]);
    }

    public function store(StoreRepositoryFilesRequest $request, Repository $repository): RedirectResponse
    {
        try {
            if ($request->hasFile('images')) {
                $paths = $this->storeUploads($request->file('images'), $repository, 'images');
                $repository->update([
                    'images' => json_encode([...$repository->imagePaths(), ...$paths]),
                ]);
            }

            if ($request->hasFile('files')) {
                foreach ($request->file('files') as $upload) {
                    $path = $upload->store($this->basePath($repository).'/files');

                    $repository->files()->create([
                        'original_name' => $upload->getClientOriginalName(),
                        'file_type' => $upload->getClientOriginalExtension(),
                        'file_path' => $path,
                        'is_public' => false,
                    ]);
                }
            }
        } catch (Throwable) {
            return $this->redirectToFiles($repository, 'Ningún archivo ha sido guardado.');
        }

        return $this->redirectToFiles($repository, 'Los archivos han sido guardados.');
    }

    public function update(
        UpdateRepositoryFileRequest $request,
        Repository $repository,
        File $file,
    ): RedirectResponse {
        abort_unless($file->repository_id === $repository->id, 404);

        $file->update([
            'is_public' => $request->boolean('is_public'),
        ]);

        return $this->redirectToFiles($repository, 'Archivo actualizado exitosamente.');
    }

    public function destroy(Repository $repository, File $file): RedirectResponse
    {
        abort_unless($file->repository_id === $repository->id, 404);

        Storage::delete($file->file_path);
        $file->delete();

        return $this->redirectToFiles($repository, 'El archivo se ha eliminado exitosamente.');
    }

    public function destroyImage(Repository $repository, int $index): RedirectResponse
    {
        $images = $repository->imagePaths();

        if (! array_key_exists($index, $images)) {
            abort(404);
        }

        if ($repository->is_public && count($images) === 1) {
            return back()->withErrors([
                'images' => 'Un repositorio público necesita al menos una imagen de portada.',
            ]);
        }

        $path = $images[$index];
        Storage::delete($path);

        unset($images[$index]);
        $repository->update([
            'images' => json_encode(array_values($images)),
        ]);

        return $this->redirectToFiles($repository, 'La imagen se ha eliminado exitosamente.');
    }

    public function download(File $file, RepositoryAccess $access): StreamedResponse|HttpResponse
    {
        $user = auth()->user();
        $repository = $file->repository()->firstOrFail();

        $canAccess = $file->is_public
            || ($user && $access->canViewPrivateFiles($user, $repository));

        abort_unless($canAccess, 403);

        return Storage::download($file->file_path, $file->original_name);
    }

    /**
     * @param  array<int, UploadedFile>  $uploads
     * @return list<string>
     */
    private function storeUploads(array $uploads, Repository $repository, string $folder): array
    {
        $paths = [];

        foreach ($uploads as $upload) {
            $paths[] = $upload->store($this->basePath($repository).'/'.$folder);
        }

        return $paths;
    }

    private function redirectToFiles(Repository $repository, string $status): RedirectResponse
    {
        return redirect()
            ->route('repositories.account.show', [
                'repository' => $repository,
                'tab' => 'files',
            ])
            ->with('status', $status);
    }

    private function basePath(Repository $repository): string
    {
        $userCareerCode = auth()->user()?->careerCode();
        $repoCareerCode = $repository->career()->value('code');
        $career = $userCareerCode ?: $repoCareerCode ?: 'general';

        return 'files/'.$career.'/'.date('Y').'/repository-'.$repository->id;
    }
}
