<?php

namespace App\Http\Requests;

use App\Support\Permissions;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateRepositoryFeaturedRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can(Permissions::REPOSITORIES_FEATURE) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'featured' => ['required', 'boolean'],
        ];
    }

    /** Only public projects can be featured (REP-R41). */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if ($this->boolean('featured') && ! $this->route('repository')->is_public) {
                $validator->errors()->add('featured', 'Solo se puede destacar un proyecto público.');
            }
        });
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'featured.required' => 'Indica si el proyecto se destaca o no.',
            'featured.boolean' => 'Indica si el proyecto se destaca o no.',
        ];
    }
}
