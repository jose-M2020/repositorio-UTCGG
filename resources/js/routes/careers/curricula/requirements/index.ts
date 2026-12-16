import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\CurriculumRequirementController::store
 * @see app/Http/Controllers/CurriculumRequirementController.php:30
 * @route '/careers/{career}/curricula/{curriculum}/requirements'
 */
export const store = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/careers/{career}/curricula/{curriculum}/requirements',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CurriculumRequirementController::store
 * @see app/Http/Controllers/CurriculumRequirementController.php:30
 * @route '/careers/{career}/curricula/{curriculum}/requirements'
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
* @see \App\Http\Controllers\CurriculumRequirementController::store
 * @see app/Http/Controllers/CurriculumRequirementController.php:30
 * @route '/careers/{career}/curricula/{curriculum}/requirements'
 */
store.post = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\CurriculumRequirementController::store
 * @see app/Http/Controllers/CurriculumRequirementController.php:30
 * @route '/careers/{career}/curricula/{curriculum}/requirements'
 */
    const storeForm = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CurriculumRequirementController::store
 * @see app/Http/Controllers/CurriculumRequirementController.php:30
 * @route '/careers/{career}/curricula/{curriculum}/requirements'
 */
        storeForm.post = (args: { career: number | { id: number }, curriculum: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\CurriculumRequirementController::update
 * @see app/Http/Controllers/CurriculumRequirementController.php:63
 * @route '/careers/{career}/curricula/{curriculum}/requirements/{requirement}'
 */
export const update = (args: { career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/careers/{career}/curricula/{curriculum}/requirements/{requirement}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\CurriculumRequirementController::update
 * @see app/Http/Controllers/CurriculumRequirementController.php:63
 * @route '/careers/{career}/curricula/{curriculum}/requirements/{requirement}'
 */
update.url = (args: { career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    career: args[0],
                    curriculum: args[1],
                    requirement: args[2],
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
                                requirement: typeof args.requirement === 'object'
                ? args.requirement.id
                : args.requirement,
                }

    return update.definition.url
            .replace('{career}', parsedArgs.career.toString())
            .replace('{curriculum}', parsedArgs.curriculum.toString())
            .replace('{requirement}', parsedArgs.requirement.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CurriculumRequirementController::update
 * @see app/Http/Controllers/CurriculumRequirementController.php:63
 * @route '/careers/{career}/curricula/{curriculum}/requirements/{requirement}'
 */
update.put = (args: { career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\CurriculumRequirementController::update
 * @see app/Http/Controllers/CurriculumRequirementController.php:63
 * @route '/careers/{career}/curricula/{curriculum}/requirements/{requirement}'
 */
    const updateForm = (args: { career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CurriculumRequirementController::update
 * @see app/Http/Controllers/CurriculumRequirementController.php:63
 * @route '/careers/{career}/curricula/{curriculum}/requirements/{requirement}'
 */
        updateForm.put = (args: { career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\CurriculumRequirementController::destroy
 * @see app/Http/Controllers/CurriculumRequirementController.php:102
 * @route '/careers/{career}/curricula/{curriculum}/requirements/{requirement}'
 */
export const destroy = (args: { career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/careers/{career}/curricula/{curriculum}/requirements/{requirement}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\CurriculumRequirementController::destroy
 * @see app/Http/Controllers/CurriculumRequirementController.php:102
 * @route '/careers/{career}/curricula/{curriculum}/requirements/{requirement}'
 */
destroy.url = (args: { career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    career: args[0],
                    curriculum: args[1],
                    requirement: args[2],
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
                                requirement: typeof args.requirement === 'object'
                ? args.requirement.id
                : args.requirement,
                }

    return destroy.definition.url
            .replace('{career}', parsedArgs.career.toString())
            .replace('{curriculum}', parsedArgs.curriculum.toString())
            .replace('{requirement}', parsedArgs.requirement.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CurriculumRequirementController::destroy
 * @see app/Http/Controllers/CurriculumRequirementController.php:102
 * @route '/careers/{career}/curricula/{curriculum}/requirements/{requirement}'
 */
destroy.delete = (args: { career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\CurriculumRequirementController::destroy
 * @see app/Http/Controllers/CurriculumRequirementController.php:102
 * @route '/careers/{career}/curricula/{curriculum}/requirements/{requirement}'
 */
    const destroyForm = (args: { career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CurriculumRequirementController::destroy
 * @see app/Http/Controllers/CurriculumRequirementController.php:102
 * @route '/careers/{career}/curricula/{curriculum}/requirements/{requirement}'
 */
        destroyForm.delete = (args: { career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } } | [career: number | { id: number }, curriculum: number | { id: number }, requirement: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const requirements = {
    store: Object.assign(store, store),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
}

export default requirements