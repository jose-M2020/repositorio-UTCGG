<?php

namespace App\Http\Requests;

use App\Models\Repository;
use App\Support\Permissions;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreRepositoryFilesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can(Permissions::FILES_CREATE) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'files' => ['required_without:images', 'array', 'max:5'],
            'files.*' => ['required', 'file', 'mimes:zip,rar,pdf,doc,docx', 'max:20480'],
            'images' => ['required_without:files', 'array', 'max:'.Repository::MAX_IMAGES],
            'images.*' => [
                'required',
                'file',
                'mimes:png,jpg,jpeg,webp',
                'max:5120',
                'dimensions:min_width=800,min_height=450,max_width=6000,max_height=6000',
            ],
        ];
    }

    /** The cap counts the images the repository already has (FILE-R7). */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            /** @var Repository $repository */
            $repository = $this->route('repository');
            $max = Repository::MAX_IMAGES;
            $remaining = $max - count($repository->imagePaths());
            $incoming = count($this->file('images') ?? []);

            if ($incoming > 0 && $incoming > $remaining) {
                $validator->errors()->add('images', $remaining > 0
                    ? "El repositorio admite máximo {$max} imágenes; puedes agregar {$remaining} más."
                    : "El repositorio ya tiene las {$max} imágenes permitidas. Quita una para agregar otra.");
            }
        });
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'files.required_without' => 'Selecciona al menos un documento o una imagen.',
            'images.required_without' => 'Selecciona al menos una imagen o un documento.',
            'images.max' => 'Puedes subir máximo :max imágenes.',
            'images.*.mimes' => 'La imagen :position debe ser PNG, JPG o WebP.',
            'images.*.max' => 'La imagen :position pesa más de 5 MB.',
            'images.*.dimensions' => 'La imagen :position debe medir al menos 800×450 px y como máximo 6000×6000 px.',
        ];
    }
}
