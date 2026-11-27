<?php

namespace App\Http\Requests;

use App\Services\Academic\AdvanceCohortTermService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CohortAdvanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'destination_academic_period_id' => ['required', 'integer', 'exists:academic_periods,id'],
            'mode' => ['required', 'string', Rule::in([
                AdvanceCohortTermService::MODE_ADVANCE,
                AdvanceCohortTermService::MODE_CONFIRM,
            ])],
            'career_ids' => ['nullable', 'array'],
            'career_ids.*' => ['integer', 'exists:careers,id'],
            'preview' => ['sometimes', 'boolean'],
            'stage_boundary_decisions' => ['nullable', 'array'],
            'stage_boundary_decisions.*' => ['string', Rule::in([
                AdvanceCohortTermService::BOUNDARY_CONTINUE,
                AdvanceCohortTermService::BOUNDARY_GRADUATE_STAGE,
            ])],
        ];
    }
}