import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentTermImportController::preview
 * @see app/Http/Controllers/StudentTermImportController.php:24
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
 * @see app/Http/Controllers/StudentTermImportController.php:24
 * @route '/academic/term-import/preview'
 */
preview.url = (options?: RouteQueryOptions) => {
    return preview.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentTermImportController::preview
 * @see app/Http/Controllers/StudentTermImportController.php:24
 * @route '/academic/term-import/preview'
 */
preview.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: preview.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentTermImportController::preview
 * @see app/Http/Controllers/StudentTermImportController.php:24
 * @route '/academic/term-import/preview'
 */
    const previewForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: preview.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentTermImportController::preview
 * @see app/Http/Controllers/StudentTermImportController.php:24
 * @route '/academic/term-import/preview'
 */
        previewForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: preview.url(options),
            method: 'post',
        })
    
    preview.form = previewForm
/**
* @see \App\Http\Controllers\StudentTermImportController::apply
 * @see app/Http/Controllers/StudentTermImportController.php:39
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
 * @see app/Http/Controllers/StudentTermImportController.php:39
 * @route '/academic/term-import/apply'
 */
apply.url = (options?: RouteQueryOptions) => {
    return apply.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentTermImportController::apply
 * @see app/Http/Controllers/StudentTermImportController.php:39
 * @route '/academic/term-import/apply'
 */
apply.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: apply.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentTermImportController::apply
 * @see app/Http/Controllers/StudentTermImportController.php:39
 * @route '/academic/term-import/apply'
 */
    const applyForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: apply.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentTermImportController::apply
 * @see app/Http/Controllers/StudentTermImportController.php:39
 * @route '/academic/term-import/apply'
 */
        applyForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: apply.url(options),
            method: 'post',
        })
    
    apply.form = applyForm
/**
* @see \App\Http\Controllers\StudentTermImportController::downloadRejections
 * @see app/Http/Controllers/StudentTermImportController.php:54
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
 * @see app/Http/Controllers/StudentTermImportController.php:54
 * @route '/academic/term-import/rejections'
 */
downloadRejections.url = (options?: RouteQueryOptions) => {
    return downloadRejections.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentTermImportController::downloadRejections
 * @see app/Http/Controllers/StudentTermImportController.php:54
 * @route '/academic/term-import/rejections'
 */
downloadRejections.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: downloadRejections.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentTermImportController::downloadRejections
 * @see app/Http/Controllers/StudentTermImportController.php:54
 * @route '/academic/term-import/rejections'
 */
    const downloadRejectionsForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: downloadRejections.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentTermImportController::downloadRejections
 * @see app/Http/Controllers/StudentTermImportController.php:54
 * @route '/academic/term-import/rejections'
 */
        downloadRejectionsForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: downloadRejections.url(options),
            method: 'post',
        })
    
    downloadRejections.form = downloadRejectionsForm
const StudentTermImportController = { preview, apply, downloadRejections }

export default StudentTermImportController