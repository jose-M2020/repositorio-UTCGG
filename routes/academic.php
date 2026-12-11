<?php

use App\Http\Controllers\AcademicCalendarController;
use App\Http\Controllers\AcademicPeriodController;
use App\Http\Controllers\CohortAdvanceController;
use App\Http\Controllers\StudentTermImportController;
use Illuminate\Support\Facades\Route;

Route::post('academic-periods/generate', [AcademicPeriodController::class, 'generate'])
    ->name('academic_periods.generate');

Route::resource('academic-periods', AcademicPeriodController::class)
    ->except(['create', 'edit', 'show'])
    ->names('academic_periods')
    ->parameters(['academic-periods' => 'academic_period']);

Route::post('academic-periods/{academic_period}/mark-current', [AcademicPeriodController::class, 'markCurrent'])
    ->name('academic_periods.mark-current');

Route::post('academic-periods/{academic_period}/generate-project-periods', [AcademicPeriodController::class, 'generateProjectPeriods'])
    ->name('academic_periods.generate-project-periods');

Route::get('academic/cohort-advance', [CohortAdvanceController::class, 'index'])
    ->name('academic.cohort-advance.index');
Route::get('academic/cohort-advance/run', [CohortAdvanceController::class, 'run'])
    ->name('academic.cohort-advance.run');
Route::post('academic/cohort-advance', [CohortAdvanceController::class, 'store'])
    ->name('academic.cohort-advance.store');

Route::post('academic/term-import/preview', [StudentTermImportController::class, 'preview'])
    ->name('academic.term-import.preview');
Route::post('academic/term-import/apply', [StudentTermImportController::class, 'apply'])
    ->name('academic.term-import.apply');
Route::post('academic/term-import/rejections', [StudentTermImportController::class, 'downloadRejections'])
    ->name('academic.term-import.rejections');

Route::get('academic/calendar', [AcademicCalendarController::class, 'index'])
    ->name('academic.calendar.index');
Route::get('api/academic/calendar', [AcademicCalendarController::class, 'institutionalTimeline'])
    ->name('academic.calendar.institutional-timeline');
Route::get('careers/{career}/curriculum', [AcademicCalendarController::class, 'careerCurriculumTimeline'])
    ->name('academic.calendar.career-curriculum-timeline');