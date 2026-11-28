import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\CurriculumStageController::store
 * @see app/Http/Controllers/CurriculumStageController.php:31
 * @route '/careers/{career}/curricula/{curriculum}/stages'
 */
export const store = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/careers/{career}/curricula/{curriculum}/stages',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CurriculumStageController::store
 * @see app/Http/Controllers/CurriculumStageController.php:31
 * @route '/careers/{career}/curricula/{curriculum}/stages'
 */
store.url = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{career}', parsedArgs.career.toString())
            .replace('{curriculum}', parsedArgs.curriculum.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CurriculumStageController::store
 * @see app/Http/Controllers/CurriculumStageController.php:31
 * @route '/careers/{career}/curricula/{curriculum}/stages'
 */
store.post = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\CurriculumStageController::store
 * @see app/Http/Controllers/CurriculumStageController.php:31
 * @route '/careers/{career}/curricula/{curriculum}/stages'
 */
    const storeForm = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CurriculumStageController::store
 * @see app/Http/Controllers/CurriculumStageController.php:31
 * @route '/careers/{career}/curricula/{curriculum}/stages'
 */
        storeForm.post = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\CurriculumStageController::update
 * @see app/Http/Controllers/CurriculumStageController.php:56
 * @route '/careers/{career}/curricula/{curriculum}/stages/{stage}'
 */
export const update = (args: { career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/careers/{career}/curricula/{curriculum}/stages/{stage}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\CurriculumStageController::update
 * @see app/Http/Controllers/CurriculumStageController.php:56
 * @route '/careers/{career}/curricula/{curriculum}/stages/{stage}'
 */
update.url = (args: { career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    career: args[0],
                    curriculum: args[1],
                    stage: args[2],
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
                                stage: typeof args.stage === 'object'
                ? args.stage.id
                : args.stage,
                }

    return update.definition.url
            .replace('{career}', parsedArgs.career.toString())
            .replace('{curriculum}', parsedArgs.curriculum.toString())
            .replace('{stage}', parsedArgs.stage.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CurriculumStageController::update
 * @see app/Http/Controllers/CurriculumStageController.php:56
 * @route '/careers/{career}/curricula/{curriculum}/stages/{stage}'
 */
update.put = (args: { career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\CurriculumStageController::update
 * @see app/Http/Controllers/CurriculumStageController.php:56
 * @route '/careers/{career}/curricula/{curriculum}/stages/{stage}'
 */
    const updateForm = (args: { career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CurriculumStageController::update
 * @see app/Http/Controllers/CurriculumStageController.php:56
 * @route '/careers/{career}/curricula/{curriculum}/stages/{stage}'
 */
        updateForm.put = (args: { career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\CurriculumStageController::destroy
 * @see app/Http/Controllers/CurriculumStageController.php:81
 * @route '/careers/{career}/curricula/{curriculum}/stages/{stage}'
 */
export const destroy = (args: { career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/careers/{career}/curricula/{curriculum}/stages/{stage}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\CurriculumStageController::destroy
 * @see app/Http/Controllers/CurriculumStageController.php:81
 * @route '/careers/{career}/curricula/{curriculum}/stages/{stage}'
 */
destroy.url = (args: { career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    career: args[0],
                    curriculum: args[1],
                    stage: args[2],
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
                                stage: typeof args.stage === 'object'
                ? args.stage.id
                : args.stage,
                }

    return destroy.definition.url
            .replace('{career}', parsedArgs.career.toString())
            .replace('{curriculum}', parsedArgs.curriculum.toString())
            .replace('{stage}', parsedArgs.stage.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CurriculumStageController::destroy
 * @see app/Http/Controllers/CurriculumStageController.php:81
 * @route '/careers/{career}/curricula/{curriculum}/stages/{stage}'
 */
destroy.delete = (args: { career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\CurriculumStageController::destroy
 * @see app/Http/Controllers/CurriculumStageController.php:81
 * @route '/careers/{career}/curricula/{curriculum}/stages/{stage}'
 */
    const destroyForm = (args: { career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CurriculumStageController::destroy
 * @see app/Http/Controllers/CurriculumStageController.php:81
 * @route '/careers/{career}/curricula/{curriculum}/stages/{stage}'
 */
        destroyForm.delete = (args: { career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, stage: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const stages = {
    store: Object.assign(store, store),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
}

export default stages