<?php

namespace App\Http\Requests\Concerns;

use App\Models\Repository;
use Illuminate\Validation\Validator;

/** A private repository needs at least one cover image to go public (FILE-R7). */
trait RequiresCoverToPublish
{
    protected function ensureCoverBeforePublishing(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            /** @var Repository $repository */
            $repository = $this->route('repository');

            if (
                $this->input('visibility') === 'public'
                && ! $repository->is_public
                && $repository->imagePaths() === []
            ) {
                $validator->errors()->add(
                    'visibility',
                    'Agrega al menos una imagen de portada antes de hacerlo público.',
                );
            }
        });
    }
}
