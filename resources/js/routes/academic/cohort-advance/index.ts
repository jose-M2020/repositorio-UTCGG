import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\CohortAdvanceController::index
 * @see app/Http/Controllers/CohortAdvanceController.php:28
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
 * @see app/Http/Controllers/CohortAdvanceController.php:28
 * @route '/academic/cohort-advance'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CohortAdvanceController::index
 * @see app/Http/Controllers/CohortAdvanceController.php:28
 * @route '/academic/cohort-advance'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\CohortAdvanceController::index
 * @see app/Http/Controllers/CohortAdvanceController.php:28
 * @route '/academic/cohort-advance'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\CohortAdvanceController::store
 * @see app/Http/Controllers/CohortAdvanceController.php:57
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
 * @see app/Http/Controllers/CohortAdvanceController.php:57
 * @route '/academic/cohort-advance'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CohortAdvanceController::store
 * @see app/Http/Controllers/CohortAdvanceController.php:57
 * @route '/academic/cohort-advance'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})
const cohortAdvance = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
}

export default cohortAdvance