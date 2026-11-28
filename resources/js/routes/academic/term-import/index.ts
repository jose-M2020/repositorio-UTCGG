import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentTermImportController::index
 * @see app/Http/Controllers/StudentTermImportController.php:26
 * @route '/academic/term-import'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/academic/term-import',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentTermImportController::index
 * @see app/Http/Controllers/StudentTermImportController.php:26
 * @route '/academic/term-import'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentTermImportController::index
 * @see app/Http/Controllers/StudentTermImportController.php:26
 * @route '/academic/term-import'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\StudentTermImportController::index
 * @see app/Http/Controllers/StudentTermImportController.php:26
 * @route '/academic/term-import'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\StudentTermImportController::index
 * @see app/Http/Controllers/StudentTermImportController.php:26
 * @route '/academic/term-import'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\StudentTermImportController::index
 * @see app/Http/Controllers/StudentTermImportController.php:26
 * @route '/academic/term-import'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\StudentTermImportController::index
 * @see app/Http/Controllers/StudentTermImportController.php:26
 * @route '/academic/term-import'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\StudentTermImportController::preview
 * @see app/Http/Controllers/StudentTermImportController.php:31
 * @route '/academic/term-import/preview'
 */
export const preview = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: preview.url(options),
    method: 'post',
})

preview.definition = {
    methods: ["post"],
    url: '/academic/term-import/preview',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentTermImportController::preview
 * @see app/Http/Controllers/StudentTermImportController.php:31
 * @route '/academic/term-import/preview'
 */
preview.url = (options?: RouteQueryOptions) => {
    return preview.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentTermImportController::preview
 * @see app/Http/Controllers/StudentTermImportController.php:31
 * @route '/academic/term-import/preview'
 */
preview.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: preview.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentTermImportController::preview
 * @see app/Http/Controllers/StudentTermImportController.php:31
 * @route '/academic/term-import/preview'
 */
    const previewForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: preview.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentTermImportController::preview
 * @see app/Http/Controllers/StudentTermImportController.php:31
 * @route '/academic/term-import/preview'
 */
        previewForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: preview.url(options),
            method: 'post',
        })
    
    preview.form = previewForm
/**
* @see \App\Http\Controllers\StudentTermImportController::apply
 * @see app/Http/Controllers/StudentTermImportController.php:46
 * @route '/academic/term-import/apply'
 */
export const apply = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: apply.url(options),
    method: 'post',
})

apply.definition = {
    methods: ["post"],
    url: '/academic/term-import/apply',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentTermImportController::apply
 * @see app/Http/Controllers/StudentTermImportController.php:46
 * @route '/academic/term-import/apply'
 */
apply.url = (options?: RouteQueryOptions) => {
    return apply.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentTermImportController::apply
 * @see app/Http/Controllers/StudentTermImportController.php:46
 * @route '/academic/term-import/apply'
 */
apply.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: apply.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentTermImportController::apply
 * @see app/Http/Controllers/StudentTermImportController.php:46
 * @route '/academic/term-import/apply'
 */
    const applyForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: apply.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentTermImportController::apply
 * @see app/Http/Controllers/StudentTermImportController.php:46
 * @route '/academic/term-import/apply'
 */
        applyForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: apply.url(options),
            method: 'post',
        })
    
    apply.form = applyForm
/**
* @see \App\Http\Controllers\StudentTermImportController::rejections
 * @see app/Http/Controllers/StudentTermImportController.php:61
 * @route '/academic/term-import/rejections'
 */
export const rejections = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: rejections.url(options),
    method: 'post',
})

rejections.definition = {
    methods: ["post"],
    url: '/academic/term-import/rejections',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentTermImportController::rejections
 * @see app/Http/Controllers/StudentTermImportController.php:61
 * @route '/academic/term-import/rejections'
 */
rejections.url = (options?: RouteQueryOptions) => {
    return rejections.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentTermImportController::rejections
 * @see app/Http/Controllers/StudentTermImportController.php:61
 * @route '/academic/term-import/rejections'
 */
rejections.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: rejections.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentTermImportController::rejections
 * @see app/Http/Controllers/StudentTermImportController.php:61
 * @route '/academic/term-import/rejections'
 */
    const rejectionsForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: rejections.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentTermImportController::rejections
 * @see app/Http/Controllers/StudentTermImportController.php:61
 * @route '/academic/term-import/rejections'
 */
        rejectionsForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: rejections.url(options),
            method: 'post',
        })
    
    rejections.form = rejectionsForm
const termImport = {
    index: Object.assign(index, index),
preview: Object.assign(preview, preview),
apply: Object.assign(apply, apply),
rejections: Object.assign(rejections, rejections),
}

export default termImport