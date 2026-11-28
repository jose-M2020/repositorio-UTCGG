import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import stages from './stages'
import requirements from './requirements'
/**
* @see \App\Http\Controllers\CurriculumController::index
 * @see app/Http/Controllers/CurriculumController.php:34
 * @route '/careers/{career}/curricula'
 */
export const index = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/careers/{career}/curricula',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\CurriculumController::index
 * @see app/Http/Controllers/CurriculumController.php:34
 * @route '/careers/{career}/curricula'
 */
index.url = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { career: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { career: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    career: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        career: typeof args.career === 'object'
                ? args.career.id
                : args.career,
                }

    return index.definition.url
            .replace('{career}', parsedArgs.career.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CurriculumController::index
 * @see app/Http/Controllers/CurriculumController.php:34
 * @route '/careers/{career}/curricula'
 */
index.get = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\CurriculumController::index
 * @see app/Http/Controllers/CurriculumController.php:34
 * @route '/careers/{career}/curricula'
 */
index.head = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\CurriculumController::index
 * @see app/Http/Controllers/CurriculumController.php:34
 * @route '/careers/{career}/curricula'
 */
    const indexForm = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\CurriculumController::index
 * @see app/Http/Controllers/CurriculumController.php:34
 * @route '/careers/{career}/curricula'
 */
        indexForm.get = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\CurriculumController::index
 * @see app/Http/Controllers/CurriculumController.php:34
 * @route '/careers/{career}/curricula'
 */
        indexForm.head = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\CurriculumController::store
 * @see app/Http/Controllers/CurriculumController.php:69
 * @route '/careers/{career}/curricula'
 */
export const store = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/careers/{career}/curricula',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CurriculumController::store
 * @see app/Http/Controllers/CurriculumController.php:69
 * @route '/careers/{career}/curricula'
 */
store.url = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { career: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { career: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    career: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        career: typeof args.career === 'object'
                ? args.career.id
                : args.career,
                }

    return store.definition.url
            .replace('{career}', parsedArgs.career.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CurriculumController::store
 * @see app/Http/Controllers/CurriculumController.php:69
 * @route '/careers/{career}/curricula'
 */
store.post = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\CurriculumController::store
 * @see app/Http/Controllers/CurriculumController.php:69
 * @route '/careers/{career}/curricula'
 */
    const storeForm = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CurriculumController::store
 * @see app/Http/Controllers/CurriculumController.php:69
 * @route '/careers/{career}/curricula'
 */
        storeForm.post = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\CurriculumController::update
 * @see app/Http/Controllers/CurriculumController.php:89
 * @route '/careers/{career}/curricula/{curriculum}'
 */
export const update = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/careers/{career}/curricula/{curriculum}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\CurriculumController::update
 * @see app/Http/Controllers/CurriculumController.php:89
 * @route '/careers/{career}/curricula/{curriculum}'
 */
update.url = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    career: args[0],
                    curriculum: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        career: typeof args.career === 'object'
                ? args.career.id
                : args.career,
                                curriculum: typeof args.curriculum === 'object'
                ? args.curriculum.id
                : args.curriculum,
                }

    return update.definition.url
            .replace('{career}', parsedArgs.career.toString())
            .replace('{curriculum}', parsedArgs.curriculum.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CurriculumController::update
 * @see app/Http/Controllers/CurriculumController.php:89
 * @route '/careers/{career}/curricula/{curriculum}'
 */
update.put = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\CurriculumController::update
 * @see app/Http/Controllers/CurriculumController.php:89
 * @route '/careers/{career}/curricula/{curriculum}'
 */
    const updateForm = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CurriculumController::update
 * @see app/Http/Controllers/CurriculumController.php:89
 * @route '/careers/{career}/curricula/{curriculum}'
 */
        updateForm.put = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\CurriculumController::destroy
 * @see app/Http/Controllers/CurriculumController.php:113
 * @route '/careers/{career}/curricula/{curriculum}'
 */
export const destroy = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/careers/{career}/curricula/{curriculum}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\CurriculumController::destroy
 * @see app/Http/Controllers/CurriculumController.php:113
 * @route '/careers/{career}/curricula/{curriculum}'
 */
destroy.url = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    career: args[0],
                    curriculum: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        career: typeof args.career === 'object'
                ? args.career.id
                : args.career,
                                curriculum: typeof args.curriculum === 'object'
                ? args.curriculum.id
                : args.curriculum,
                }

    return destroy.definition.url
            .replace('{career}', parsedArgs.career.toString())
            .replace('{curriculum}', parsedArgs.curriculum.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CurriculumController::destroy
 * @see app/Http/Controllers/CurriculumController.php:113
 * @route '/careers/{career}/curricula/{curriculum}'
 */
destroy.delete = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\CurriculumController::destroy
 * @see app/Http/Controllers/CurriculumController.php:113
 * @route '/careers/{career}/curricula/{curriculum}'
 */
    const destroyForm = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CurriculumController::destroy
 * @see app/Http/Controllers/CurriculumController.php:113
 * @route '/careers/{career}/curricula/{curriculum}'
 */
        destroyForm.delete = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const curricula = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
stages: Object.assign(stages, stages),
requirements: Object.assign(requirements, requirements),
}

export default curricula