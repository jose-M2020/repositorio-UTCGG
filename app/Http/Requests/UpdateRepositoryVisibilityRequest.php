<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\RequiresCoverToPublish;
use App\Support\Permissions;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateRepositoryVisibilityRequest extends FormRequest
{
    use RequiresCoverToPublish;

    public function authorize(): bool
    {
        return $this->user()?->can(Permissions::REPOSITORIES_EDIT) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'visibility' => ['required', Rule::in(['public', 'private'])],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $this->ensureCoverBeforePublishing($validator);
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'visibility.required' => 'Indica si el repositorio es público o privado.',
            'visibility.in' => 'La visibilidad debe ser pública o privada.',
        ];
    }
}
