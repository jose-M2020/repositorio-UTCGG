<?php

namespace App\Http\Requests;

use App\Enums\ProjectPeriodStatus;
use App\Models\ProjectPeriod;
use App\Support\Permissions;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateProjectPeriodRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can(Permissions::PROJECT_PERIODS_EDIT) ?? false;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        /** @var ProjectPeriod $period */
        $period = $this->route('project_period');

        return [
            'academic_period_id' => [
                'required',
                'integer',
                Rule::exists('academic_periods', 'id'),
                Rule::unique('project_periods', 'academic_period_id')
                    ->where(fn ($query) => $query->where('project_type_id', $period->project_type_id))
                    ->ignore($period->id),
            ],
            'name' => ['nullable', 'string', 'max:255'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'enrollment_opens_at' => ['nullable', 'date'],
            'enrollment_closes_at' => ['nullable', 'date', 'after_or_equal:enrollment_opens_at'],
            'advisor_default_capacity' => ['nullable', 'integer', 'min:1', 'max:100'],
            'status' => ['sometimes', Rule::enum(ProjectPeriodStatus::class)],
        ];
    }

    /** Repositories copy the school period, so it can't change under them (PER-R18). */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            /** @var ProjectPeriod $period */
            $period = $this->route('project_period');

            if (
                $this->integer('academic_period_id') !== (int) $period->academic_period_id
                && $period->repositories()->exists()
            ) {
                $validator->errors()->add(
                    'academic_period_id',
                    'No puedes cambiar el periodo escolar porque ya hay repositorios en este periodo.',
                );
            }
        });
    }
}