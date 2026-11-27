<?php

namespace App\Http\Controllers;

use App\Actions\Users\EnsureCanManageStudentLifecycle;
use App\Http\Requests\StudentLifecycleActionRequest;
use App\Models\AcademicPeriod;
use App\Models\StudentProfile;
use App\Models\User;
use App\Services\Academic\StudentLifecycle;
use Illuminate\Http\RedirectResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class StudentLifecycleController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            'auth',
        ];
    }

    public function graduateStage(
        StudentLifecycleActionRequest $request,
        User $user,
        EnsureCanManageStudentLifecycle $ensure,
        StudentLifecycle $lifecycle,
    ): RedirectResponse {
        $ensure->handle($request->user(), $user);
        $profile = $this->requireStudentProfile($user);
        $period = $this->resolvePeriod($request);

        $lifecycle->graduateStage($profile, $period, $request->user());

        return back()->with('status', 'Etapa egresada.');
    }

    public function titleStage(
        StudentLifecycleActionRequest $request,
        User $user,
        EnsureCanManageStudentLifecycle $ensure,
        StudentLifecycle $lifecycle,
    ): RedirectResponse {
        $ensure->handle($request->user(), $user);
        $profile = $this->requireStudentProfile($user);
        $period = $this->resolvePeriod($request);

        $lifecycle->titleStage($profile, $period, $request->user());

        return back()->with('status', 'Etapa titulada.');
    }

    public function temporaryLeave(
        StudentLifecycleActionRequest $request,
        User $user,
        EnsureCanManageStudentLifecycle $ensure,
        StudentLifecycle $lifecycle,
    ): RedirectResponse {
        $ensure->handle($request->user(), $user);
        $profile = $this->requireStudentProfile($user);
        $period = $this->resolvePeriod($request);

        $lifecycle->setTemporaryLeave(
            $profile,
            $period,
            $request->user(),
            $request->string('note')->toString() ?: null,
        );

        return back()->with('status', 'Baja temporal registrada.');
    }

    public function drop(
        StudentLifecycleActionRequest $request,
        User $user,
        EnsureCanManageStudentLifecycle $ensure,
        StudentLifecycle $lifecycle,
    ): RedirectResponse {
        $ensure->handle($request->user(), $user);
        $profile = $this->requireStudentProfile($user);
        $period = $this->resolvePeriod($request);

        $lifecycle->dropStudent(
            $profile,
            $period,
            $request->user(),
            $request->string('note')->toString() ?: null,
        );

        return back()->with('status', 'Baja definitiva registrada.');
    }

    public function resume(
        StudentLifecycleActionRequest $request,
        User $user,
        EnsureCanManageStudentLifecycle $ensure,
        StudentLifecycle $lifecycle,
    ): RedirectResponse {
        $ensure->handle($request->user(), $user);
        $profile = $this->requireStudentProfile($user);
        $period = $this->resolvePeriod($request);

        $lifecycle->resumeStudent($profile, $period, $request->user());

        return back()->with('status', 'Alumno reactivado.');
    }

    private function requireStudentProfile(User $user): StudentProfile
    {
        $profile = $user->studentProfile;

        abort_if($profile === null, 404);

        return $profile;
    }

    private function resolvePeriod(StudentLifecycleActionRequest $request): AcademicPeriod
    {
        return AcademicPeriod::query()->findOrFail((int) $request->validated('academic_period_id'));
    }
}