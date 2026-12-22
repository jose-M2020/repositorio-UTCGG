<?php

namespace App\Http\Requests;

use App\Models\RepositoryBusinessAdvisor;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Attach a business advisor to a repository (BA-R28): registering a new
 * person, affiliation or company asks for its complete data.
 */
class StoreRepositoryBusinessAdvisorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('attach', [
            RepositoryBusinessAdvisor::class,
            $this->route('repository'),
        ]) ?? false;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $newAdvisor = Rule::requiredIf(fn (): bool => $this->registersAdvisor());
        $newAffiliation = Rule::requiredIf(fn (): bool => $this->registersAffiliation());
        $newCompany = Rule::requiredIf(fn (): bool => $this->registersCompany());

        return [
            'existing_affiliation_id' => ['nullable', 'integer', 'exists:business_advisor_affiliations,id'],
            'existing_advisor_id' => ['nullable', 'integer', 'exists:business_advisors,id'],
            'existing_company_id' => ['nullable', 'integer', 'exists:companies,id'],
            'advisor' => ['nullable', 'array'],
            'advisor.first_name' => [$newAdvisor, 'nullable', 'string', 'max:255'],
            'advisor.last_name' => [$newAdvisor, 'nullable', 'string', 'max:255'],
            'advisor.second_last_name' => ['nullable', 'string', 'max:255'],
            'company' => ['nullable', 'array'],
            'company.name' => [$newCompany, 'nullable', 'string', 'max:255'],
            'company.rfc' => ['nullable', 'string', 'max:13'],
            'company.sector' => [$newCompany, 'nullable', 'string', 'max:255'],
            'company.phone' => [Rule::requiredIf(fn (): bool => $this->registersCompany() && ! $this->filled('company.email')), 'nullable', 'string', 'max:20'],
            'company.email' => ['nullable', 'email', 'max:255'],
            'company.notes' => ['nullable', 'string'],
            'company.address' => ['nullable', 'array'],
            'company.address.street_line' => [$newCompany, 'nullable', 'string', 'max:255'],
            'company.address.neighborhood' => ['nullable', 'string', 'max:255'],
            'company.address.city' => [$newCompany, 'nullable', 'string', 'max:255'],
            'company.address.state' => [$newCompany, 'nullable', 'string', 'max:255'],
            'company.address.postal_code' => [$newCompany, 'nullable', 'string', 'max:12'],
            'affiliation' => ['nullable', 'array'],
            'affiliation.job_title' => [$newAffiliation, 'nullable', 'string', 'max:255'],
            'affiliation.department' => ['nullable', 'string', 'max:255'],
            'affiliation.email' => [Rule::requiredIf(fn (): bool => $this->registersAffiliation() && ! $this->filled('affiliation.phone')), 'nullable', 'email', 'max:255'],
            'affiliation.phone' => ['nullable', 'string', 'max:20'],
            'notes' => ['nullable', 'string'],
            'is_primary' => ['nullable', 'boolean'],
            'send_confirmation' => ['nullable', 'boolean'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'advisor.first_name.required' => 'Escribe el nombre del asesor.',
            'advisor.last_name.required' => 'Escribe el apellido paterno del asesor.',
            'affiliation.job_title.required' => 'Escribe el puesto del asesor.',
            'affiliation.email.required' => 'Indica el correo o el teléfono del asesor.',
            'company.name.required' => 'Escribe el nombre de la empresa.',
            'company.sector.required' => 'Escribe el sector o giro de la empresa.',
            'company.phone.required' => 'Indica el teléfono o el correo de la empresa.',
            'company.address.street_line.required' => 'Escribe la calle y el número.',
            'company.address.city.required' => 'Escribe la ciudad o el municipio.',
            'company.address.state.required' => 'Escribe el estado.',
            'company.address.postal_code.required' => 'Escribe el código postal.',
        ];
    }

    private function registersAffiliation(): bool
    {
        return ! $this->filled('existing_affiliation_id');
    }

    private function registersAdvisor(): bool
    {
        return $this->registersAffiliation() && ! $this->filled('existing_advisor_id');
    }

    private function registersCompany(): bool
    {
        return $this->registersAffiliation() && ! $this->filled('existing_company_id');
    }
}
