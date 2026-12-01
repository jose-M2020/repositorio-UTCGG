<?php

namespace App\Http\Requests;

use App\Support\Permissions;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAcademicPeriodRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can(Permissions::ACADEMIC_PERIODS_MANAGE) ?? false;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'code' => ['required', 'string', 'max:20', 'regex:/^\d{4}-[1-3]$/', Rule::unique('academic_periods', 'code')],
            'name' => ['required', 'string', 'max:255'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'code.unique' => 'Este cuatrimestre ya está registrado.',
            'code.regex' => 'El código debe tener el formato AAAA-N (N = 1, 2 o 3).',
            'ends_at.after' => 'La fecha de fin debe ser posterior a la de inicio.',
        ];
    }
}
