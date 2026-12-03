<?php

namespace App\Http\Requests;

use App\Support\Permissions;
use Illuminate\Foundation\Http\FormRequest;

class PreviewPeriodParticipantsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can(Permissions::PROJECT_PERIODS_EDIT) ?? false;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'career_id' => ['nullable', 'integer', 'exists:careers,id'],
            'current_term' => ['nullable', 'integer', 'min:1', 'max:20'],
            'generation' => ['nullable', 'string', 'max:9'],
            'plan_aligned' => ['sometimes', 'boolean'],
            'q' => ['nullable', 'string', 'max:120'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('plan_aligned')) {
            $this->merge([
                'plan_aligned' => filter_var(
                    $this->input('plan_aligned'),
                    FILTER_VALIDATE_BOOLEAN,
                    FILTER_NULL_ON_FAILURE,
                ) ?? $this->boolean('plan_aligned'),
            ]);
        }
    }
}
