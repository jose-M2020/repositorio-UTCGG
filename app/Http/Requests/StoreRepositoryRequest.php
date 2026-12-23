<?php

namespace App\Http\Requests;

use App\Models\User;
use App\Support\Permissions;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates the shape of the request. Where the academic data comes from and
 * who can join is decided by RepositoryCreator, inside its transaction.
 */
class StoreRepositoryRequest extends FormRequest
{
    /** Fields that only staff can send. */
    private const STAFF_FIELDS = ['lead_user_id', 'career', 'academic_degree'];

    public function authorize(): bool
    {
        return $this->user()?->can(Permissions::REPOSITORIES_CREATE) ?? false;
    }

    protected function prepareForValidation(): void
    {
        $user = $this->user();

        if ($user instanceof User && $user->isAcademicUser()) {
            $this->replace($this->except(self::STAFF_FIELDS));
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'keywords' => ['required', 'string', 'max:255'],
            'project_period_id' => ['nullable', 'integer', 'exists:project_periods,id'],
            'project_type' => ['nullable', 'required_without:project_period_id', 'string', 'max:80', $this->activeCode('project_types')],
            'lead_user_id' => ['nullable', 'integer', 'exists:users,id'],
            'career' => ['nullable', 'string', 'max:80', $this->activeCode('careers')],
            'academic_degree' => ['nullable', 'string', 'max:80', $this->activeCode('education_levels')],
            'member_ids' => ['nullable', 'array', 'max:8'],
            'member_ids.*' => ['required', 'integer', 'distinct', 'exists:users,id'],
        ];
    }

    private function activeCode(string $table): mixed
    {
        return Rule::exists($table, 'code')->where(fn ($query) => $query->where('is_active', true));
    }
}
