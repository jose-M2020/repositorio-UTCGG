import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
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
* @see \App\Http\Controllers\StudentTermImportController::downloadRejections
 * @see app/Http/Controllers/StudentTermImportController.php:61
 * @route '/academic/term-import/rejections'
 */
export const downloadRejections = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: downloadRejections.url(options),
    method: 'post',
})

downloadRejections.definition = {
    methods: ["post"],
    url: '/academic/term-import/rejections',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentTermImportController::downloadRejections
 * @see app/Http/Controllers/StudentTermImportController.php:61
 * @route '/academic/term-import/rejections'
 */
downloadRejections.url = (options?: RouteQueryOptions) => {
    return downloadRejections.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentTermImportController::downloadRejections
 * @see app/Http/Controllers/StudentTermImportController.php:61
 * @route '/academic/term-import/rejections'
 */
downloadRejections.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: downloadRejections.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentTermImportController::downloadRejections
 * @see app/Http/Controllers/StudentTermImportController.php:61
 * @route '/academic/term-import/rejections'
 */
    const downloadRejectionsForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: downloadRejections.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentTermImportController::downloadRejections
 * @see app/Http/Controllers/StudentTermImportController.php:61
 * @route '/academic/term-import/rejections'
 */
        downloadRejectionsForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: downloadRejections.url(options),
            method: 'post',
        })
    
    downloadRejections.form = downloadRejectionsForm
const StudentTermImportController = { index, preview, apply, downloadRejections }

export default StudentTermImportController