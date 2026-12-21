<?php

namespace App\Http\Requests;

use App\Support\Permissions;
use Illuminate\Foundation\Http\FormRequest;

class AssignRepositoryCoAdvisorsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can(Permissions::ADVISORS_ASSIGN) ?? false;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $max = (int) config('projects.max_co_advisors', 2);

        return [
            'advisor_ids' => ['required', 'array', 'min:1', "max:{$max}"],
            'advisor_ids.*' => ['required', 'integer', 'distinct', 'exists:users,id'],
            'override_reasons' => ['nullable', 'array'],
            'override_reasons.*' => ['nullable', 'string', 'max:500'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'advisor_ids.max' => 'Solo puedes agregar hasta :max co-asesores.',
            'advisor_ids.required' => 'Selecciona al menos un docente.',
        ];
    }
}
