<?php

use App\Http\Controllers\CareerController;
use App\Http\Controllers\CurriculumController;
use App\Http\Controllers\CurriculumRequirementController;
use App\Http\Controllers\CurriculumStageController;
use App\Http\Controllers\EducationLevelController;
use App\Http\Controllers\ProjectTypeController;
use App\Http\Controllers\RoleController;
use Illuminate\Support\Facades\Route;

Route::resource('roles', RoleController::class)
    ->except(['create', 'edit', 'show']);

Route::resource('careers', CareerController::class)
    ->except(['create', 'edit', 'show']);
Route::patch('careers/{career}/active', [CareerController::class, 'toggleActive'])
    ->name('careers.toggle-active');

Route::get('careers/{career}/curricula', [CurriculumController::class, 'index'])
    ->name('careers.curricula.index');
Route::post('careers/{career}/curricula', [CurriculumController::class, 'store'])
    ->name('careers.curricula.store');
Route::put('careers/{career}/curricula/{curriculum}', [CurriculumController::class, 'update'])
    ->name('careers.curricula.update');
Route::delete('careers/{career}/curricula/{curriculum}', [CurriculumController::class, 'destroy'])
    ->name('careers.curricula.destroy');

Route::post('careers/{career}/curricula/{curriculum}/stages', [CurriculumStageController::class, 'store'])
    ->name('careers.curricula.stages.store');
Route::put('careers/{career}/curricula/{curriculum}/stages/{stage}', [CurriculumStageController::class, 'update'])
    ->name('careers.curricula.stages.update');
Route::delete('careers/{career}/curricula/{curriculum}/stages/{stage}', [CurriculumStageController::class, 'destroy'])
    ->name('careers.curricula.stages.destroy');

Route::post('careers/{career}/curricula/{curriculum}/requirements', [CurriculumRequirementController::class, 'store'])
    ->name('careers.curricula.requirements.store');
Route::put('careers/{career}/curricula/{curriculum}/requirements/{requirement}', [CurriculumRequirementController::class, 'update'])
    ->name('careers.curricula.requirements.update');
Route::delete('careers/{career}/curricula/{curriculum}/requirements/{requirement}', [CurriculumRequirementController::class, 'destroy'])
    ->name('careers.curricula.requirements.destroy');

Route::resource('project-types', ProjectTypeController::class)
    ->except(['create', 'edit', 'show'])
    ->names('project_types')
    ->parameters(['project-types' => 'project_type']);
Route::patch('project-types/{project_type}/active', [ProjectTypeController::class, 'toggleActive'])
    ->name('project_types.toggle-active');

Route::resource('education-levels', EducationLevelController::class)
    ->except(['create', 'edit', 'show'])
    ->names('education_levels')
    ->parameters(['education-levels' => 'education_level']);
Route::patch('education-levels/{education_level}/active', [EducationLevelController::class, 'toggleActive'])
    ->name('education_levels.toggle-active');
