<?php

namespace App\Http\Requests;

use App\Models\ProjectType;
use App\Models\User;
use App\Support\Permissions;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates each field; the create page also runs these rules as it is filled
 * in (Precognition). Where the academic data comes from and who can join is
 * decided by RepositoryCreator, inside its transaction.
 */
class StoreRepositoryRequest extends FormRequest
{
    /** Fields that only staff can send. */
    private const STAFF_FIELDS = ['with_lead', 'lead_user_id', 'career', 'academic_degree'];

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
        $isStaff = ! $this->user()?->isAcademicUser();
        $requiresPeriod = $this->typeRequiresPeriod();
        // Only a type without periods can go without a lead (REP-R25).
        $needsLead = $requiresPeriod
            || $this->filled('project_period_id')
            || $this->boolean('with_lead');

        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'keywords' => ['required', 'string', 'max:255'],
            'project_period_id' => [Rule::requiredIf($requiresPeriod), 'nullable', 'integer', 'exists:project_periods,id'],
            'project_type' => ['nullable', 'required_without:project_period_id', 'string', 'max:80', $this->activeCode('project_types')],
            'with_lead' => ['nullable', 'boolean'],
            'lead_user_id' => [Rule::requiredIf($isStaff && $needsLead), 'nullable', 'integer', 'exists:users,id'],
            'career' => [
                Rule::requiredIf($isStaff && ! $needsLead && ! $this->filled('lead_user_id')),
                'nullable',
                'string',
                'max:80',
                $this->activeCode('careers'),
            ],
            'academic_degree' => ['nullable', 'string', 'max:80', $this->activeCode('education_levels')],
            'member_ids' => ['nullable', 'array', 'max:8'],
            'member_ids.*' => ['required', 'integer', 'distinct', 'exists:users,id'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'title.required' => 'Escribe el nombre del proyecto.',
            'title.max' => 'El nombre admite máximo :max caracteres.',
            'description.required' => 'Escribe la descripción.',
            'keywords.required' => 'Agrega al menos una palabra clave. Confírmala con Enter o una coma.',
            'keywords.max' => 'Son demasiadas palabras clave. Quita algunas.',
            'project_period_id.required' => 'Selecciona el periodo de proyecto.',
            'project_period_id.exists' => 'Selecciona un periodo de proyecto válido.',
            'project_type.required_without' => 'Selecciona el tipo de proyecto.',
            'project_type.exists' => 'Selecciona un tipo de proyecto válido.',
            'lead_user_id.required' => 'Selecciona al alumno titular.',
            'lead_user_id.exists' => 'Selecciona un alumno válido.',
            'career.required' => 'Selecciona la carrera del proyecto.',
            'career.exists' => 'Selecciona una carrera válida.',
            'academic_degree.exists' => 'Selecciona un nivel válido.',
            'member_ids.max' => 'Puedes agregar máximo :max colaboradores.',
            'member_ids.*.distinct' => 'Hay colaboradores repetidos.',
            'member_ids.*.exists' => 'Uno de los colaboradores ya no existe.',
        ];
    }

    private function typeRequiresPeriod(): bool
    {
        $code = $this->input('project_type');

        return is_string($code) && ProjectType::query()
            ->active()
            ->where('code', $code)
            ->where('requires_academic_advisor', true)
            ->exists();
    }

    private function activeCode(string $table): mixed
    {
        return Rule::exists($table, 'code')->where(fn ($query) => $query->where('is_active', true));
    }
}
