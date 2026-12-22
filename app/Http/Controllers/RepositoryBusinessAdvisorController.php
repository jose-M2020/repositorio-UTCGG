<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreRepositoryBusinessAdvisorRequest;
use App\Models\Repository;
use App\Models\RepositoryBusinessAdvisor;
use App\Services\BusinessAdvisors\AttachBusinessAdvisor;
use App\Services\BusinessAdvisors\ReleaseBusinessAdvisor;
use App\Services\BusinessAdvisors\SendAdvisorConfirmation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class RepositoryBusinessAdvisorController extends Controller
{
    public function store(
        StoreRepositoryBusinessAdvisorRequest $request,
        Repository $repository,
        AttachBusinessAdvisor $attachBusinessAdvisor,
    ): RedirectResponse {
        $attachBusinessAdvisor->handle($repository, $request->user(), $request->validated());

        return redirect()
            ->route('repositories.account.show', $repository)
            ->with('status', 'Asesor empresarial adjuntado.');
    }

    public function destroy(
        Request $request,
        Repository $repository,
        RepositoryBusinessAdvisor $assignment,
        ReleaseBusinessAdvisor $releaseBusinessAdvisor,
    ): RedirectResponse {
        abort_unless($assignment->repository_id === $repository->id, 404);

        $this->authorize('release', $assignment);
        $releaseBusinessAdvisor->handle($assignment, $request->user());

        return redirect()
            ->route('repositories.account.show', $repository)
            ->with('status', 'Asesor empresarial liberado.');
    }

    public function resend(
        Request $request,
        Repository $repository,
        RepositoryBusinessAdvisor $assignment,
        SendAdvisorConfirmation $sendAdvisorConfirmation,
    ): RedirectResponse {
        abort_unless($assignment->repository_id === $repository->id, 404);

        $this->authorize('resend', $assignment);
        $sendAdvisorConfirmation->send($assignment);

        return back()->with('status', 'Correo de confirmacion reenviado.');
    }
}
