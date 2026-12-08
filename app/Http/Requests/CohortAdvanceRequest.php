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
            'entry_academic_period_ids' => ['nullable', 'array'],
            'entry_academic_period_ids.*' => ['integer', 'exists:academic_periods,id'],
            'preview' => ['sometimes', 'boolean'],
            'excluded_student_ids' => ['nullable', 'array'],
            'excluded_student_ids.*' => ['integer', 'exists:student_profiles,id'],
            'stage_boundary_decisions' => ['nullable', 'array'],
            'stage_boundary_decisions.*' => ['string', Rule::in([
                AdvanceCohortTermService::BOUNDARY_CONTINUE,
                AdvanceCohortTermService::BOUNDARY_GRADUATE_STAGE,
            ])],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function cohortPayload(): array
    {
        $validated = $this->validated();
        $decisions = [];

        foreach ($validated['stage_boundary_decisions'] ?? [] as $studentProfileId => $decision) {
            $decisions[(int) $studentProfileId] = $decision;
        }

        return [
            'destination_academic_period_id' => (int) $validated['destination_academic_period_id'],
            'mode' => $validated['mode'],
            'career_ids' => isset($validated['career_ids'])
                ? array_map('intval', $validated['career_ids'])
                : null,
            'entry_academic_period_ids' => isset($validated['entry_academic_period_ids'])
                ? array_map('intval', $validated['entry_academic_period_ids'])
                : null,
            'excluded_student_ids' => array_map(
                'intval',
                $validated['excluded_student_ids'] ?? [],
            ),
            'stage_boundary_decisions' => $decisions,
        ];
    }
}