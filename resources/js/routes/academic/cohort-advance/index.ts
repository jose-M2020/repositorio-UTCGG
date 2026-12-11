import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\CohortAdvanceController::index
 * @see app/Http/Controllers/CohortAdvanceController.php:37
 * @route '/academic/cohort-advance'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/academic/cohort-advance',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\CohortAdvanceController::index
 * @see app/Http/Controllers/CohortAdvanceController.php:37
 * @route '/academic/cohort-advance'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CohortAdvanceController::index
 * @see app/Http/Controllers/CohortAdvanceController.php:37
 * @route '/academic/cohort-advance'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\CohortAdvanceController::index
 * @see app/Http/Controllers/CohortAdvanceController.php:37
 * @route '/academic/cohort-advance'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\CohortAdvanceController::index
 * @see app/Http/Controllers/CohortAdvanceController.php:37
 * @route '/academic/cohort-advance'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\CohortAdvanceController::index
 * @see app/Http/Controllers/CohortAdvanceController.php:37
 * @route '/academic/cohort-advance'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\CohortAdvanceController::index
 * @see app/Http/Controllers/CohortAdvanceController.php:37
 * @route '/academic/cohort-advance'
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
* @see \App\Http\Controllers\CohortAdvanceController::run
 * @see app/Http/Controllers/CohortAdvanceController.php:59
 * @route '/academic/cohort-advance/run'
 */
export const run = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: run.url(options),
    method: 'get',
})

run.definition = {
    methods: ["get","head"],
    url: '/academic/cohort-advance/run',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\CohortAdvanceController::run
 * @see app/Http/Controllers/CohortAdvanceController.php:59
 * @route '/academic/cohort-advance/run'
 */
run.url = (options?: RouteQueryOptions) => {
    return run.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CohortAdvanceController::run
 * @see app/Http/Controllers/CohortAdvanceController.php:59
 * @route '/academic/cohort-advance/run'
 */
run.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: run.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\CohortAdvanceController::run
 * @see app/Http/Controllers/CohortAdvanceController.php:59
 * @route '/academic/cohort-advance/run'
 */
run.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: run.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\CohortAdvanceController::run
 * @see app/Http/Controllers/CohortAdvanceController.php:59
 * @route '/academic/cohort-advance/run'
 */
    const runForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: run.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\CohortAdvanceController::run
 * @see app/Http/Controllers/CohortAdvanceController.php:59
 * @route '/academic/cohort-advance/run'
 */
        runForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: run.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\CohortAdvanceController::run
 * @see app/Http/Controllers/CohortAdvanceController.php:59
 * @route '/academic/cohort-advance/run'
 */
        runForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: run.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    run.form = runForm
/**
* @see \App\Http\Controllers\CohortAdvanceController::store
 * @see app/Http/Controllers/CohortAdvanceController.php:130
 * @route '/academic/cohort-advance'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/academic/cohort-advance',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CohortAdvanceController::store
 * @see app/Http/Controllers/CohortAdvanceController.php:130
 * @route '/academic/cohort-advance'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CohortAdvanceController::store
 * @see app/Http/Controllers/CohortAdvanceController.php:130
 * @route '/academic/cohort-advance'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\CohortAdvanceController::store
 * @see app/Http/Controllers/CohortAdvanceController.php:130
 * @route '/academic/cohort-advance'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CohortAdvanceController::store
 * @see app/Http/Controllers/CohortAdvanceController.php:130
 * @route '/academic/cohort-advance'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const cohortAdvance = {
    index: Object.assign(index, index),
run: Object.assign(run, run),
store: Object.assign(store, store),
}

export default cohortAdvance