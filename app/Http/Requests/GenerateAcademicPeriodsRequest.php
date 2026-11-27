<?php

namespace App\Http\Requests;

use App\Support\Permissions;
use Illuminate\Foundation\Http\FormRequest;

class GenerateAcademicPeriodsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can(Permissions::ACADEMIC_PERIODS_MANAGE) ?? false;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'from' => ['required', 'string', 'regex:/^\d{4}-[1-3]$/'],
            'to' => ['required', 'string', 'regex:/^\d{4}-[1-3]$/'],
        ];
    }
}
