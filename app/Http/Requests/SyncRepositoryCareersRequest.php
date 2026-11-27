<?php

namespace App\Http\Requests;

use App\Models\Repository;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SyncRepositoryCareersRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'career_id' => [
                'required',
                'integer',
                Rule::exists('careers', 'id')->where(fn ($query) => $query->where('is_active', true)),
            ],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            /** @var Repository $repository */
            $repository = $this->route('repository');
            $careerId = (int) $this->input('career_id');

            if ((int) $repository->career_id === $careerId) {
                $validator->errors()->add(
                    'career_id',
                    'La carrera principal del repositorio no puede agregarse como carrera adicional.',
                );
            }
        });
    }
}