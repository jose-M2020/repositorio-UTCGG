<?php

namespace App\Http\Requests;

use App\Support\Permissions;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProjectPeriodRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can(Permissions::PROJECT_PERIODS_CREATE) ?? false;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'project_type_id' => [
                'required',
                'integer',
                Rule::exists('project_types', 'id')->where(fn ($query) => $query
                    ->where('is_active', true)
                    ->where('requires_academic_advisor', true)),
            ],
            'academic_period_id' => [
                'required',
                'integer',
                Rule::exists('academic_periods', 'id'),
                Rule::unique('project_periods', 'academic_period_id')->where(
                    fn ($query) => $query->where('project_type_id', $this->integer('project_type_id')),
                ),
            ],
            'name' => ['nullable', 'string', 'max:255'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'enrollment_opens_at' => ['nullable', 'date'],
            'enrollment_closes_at' => ['nullable', 'date', 'after_or_equal:enrollment_opens_at'],
            'advisor_default_capacity' => ['nullable', 'integer', 'min:1', 'max:100'],
        ];
    }
}