<?php

namespace App\Http\Requests;

use App\Enums\UserType;
use App\Models\Role;
use App\Support\Permissions;
use App\Support\UserRoles;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateRoleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can(Permissions::ROLES_EDIT) ?? false;
    }

    protected function prepareForValidation(): void
    {
        /** @var Role $role */
        $role = $this->route('role');

        // Technical name is immutable after create (system and custom).
        $this->merge([
            'name' => $role->name,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var Role $role */
        $role = $this->route('role');

        return [
            'label' => ['required', 'string', 'max:255'],
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::in([$role->name]),
            ],
            'user_type' => ['required', 'string', Rule::enum(UserType::class)],
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['string', Rule::exists('permissions', 'name')],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            /** @var Role $role */
            $role = $this->route('role');
            $newType = $this->string('user_type')->toString();

            if (
                UserRoles::isSystem($role->name)
                && $role->user_type?->value !== null
                && $newType !== $role->user_type->value
            ) {
                $validator->errors()->add(
                    'user_type',
                    'No se puede cambiar el tipo de usuario de un rol del sistema.',
                );
            }
        });
    }
}
