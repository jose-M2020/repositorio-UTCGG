<?php

namespace App\Http\Requests;

use App\Enums\UserType;
use App\Support\Permissions;
use App\Support\UserRoles;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRoleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can(Permissions::ROLES_CREATE) ?? false;
    }

    protected function prepareForValidation(): void
    {
        $label = $this->string('label')->toString();
        $name = $this->string('name')->toString();

        if ($label !== '' && $name === '') {
            $this->merge([
                'name' => UserRoles::uniqueNameFromLabel($label),
            ]);
        }

        if ($name !== '') {
            $this->merge([
                'name' => UserRoles::slugFromLabel($name),
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'label' => ['required', 'string', 'max:255'],
            'name' => [
                'required',
                'string',
                'max:255',
                'regex:/^[a-z0-9]+(?:_[a-z0-9]+)*$/',
                Rule::unique('roles', 'name'),
            ],
            'user_type' => ['required', 'string', Rule::enum(UserType::class)],
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['string', Rule::exists('permissions', 'name')],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.regex' => 'El identificador solo puede usar minúsculas, números y guiones bajos.',
        ];
    }
}
