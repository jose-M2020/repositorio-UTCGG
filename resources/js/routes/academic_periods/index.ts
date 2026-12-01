import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\AcademicPeriodController::generate
 * @see app/Http/Controllers/AcademicPeriodController.php:77
 * @route '/academic-periods/generate'
 */
export const generate = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: generate.url(options),
    method: 'post',
})

generate.definition = {
    methods: ["post"],
    url: '/academic-periods/generate',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AcademicPeriodController::generate
 * @see app/Http/Controllers/AcademicPeriodController.php:77
 * @route '/academic-periods/generate'
 */
generate.url = (options?: RouteQueryOptions) => {
    return generate.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicPeriodController::generate
 * @see app/Http/Controllers/AcademicPeriodController.php:77
 * @route '/academic-periods/generate'
 */
generate.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: generate.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\AcademicPeriodController::generate
 * @see app/Http/Controllers/AcademicPeriodController.php:77
 * @route '/academic-periods/generate'
 */
    const generateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: generate.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\AcademicPeriodController::generate
 * @see app/Http/Controllers/AcademicPeriodController.php:77
 * @route '/academic-periods/generate'
 */
        generateForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: generate.url(options),
            method: 'post',
        })
    
    generate.form = generateForm
/**
* @see \App\Http\Controllers\AcademicPeriodController::index
 * @see app/Http/Controllers/AcademicPeriodController.php:33
 * @route '/academic-periods'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/academic-periods',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AcademicPeriodController::index
 * @see app/Http/Controllers/AcademicPeriodController.php:33
 * @route '/academic-periods'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicPeriodController::index
 * @see app/Http/Controllers/AcademicPeriodController.php:33
 * @route '/academic-periods'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AcademicPeriodController::index
 * @see app/Http/Controllers/AcademicPeriodController.php:33
 * @route '/academic-periods'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\AcademicPeriodController::index
 * @see app/Http/Controllers/AcademicPeriodController.php:33
 * @route '/academic-periods'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\AcademicPeriodController::index
 * @see app/Http/Controllers/AcademicPeriodController.php:33
 * @route '/academic-periods'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\AcademicPeriodController::index
 * @see app/Http/Controllers/AcademicPeriodController.php:33
 * @route '/academic-periods'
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
* @see \App\Http\Controllers\AcademicPeriodController::store
 * @see app/Http/Controllers/AcademicPeriodController.php:50
 * @route '/academic-periods'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/academic-periods',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AcademicPeriodController::store
 * @see app/Http/Controllers/AcademicPeriodController.php:50
 * @route '/academic-periods'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicPeriodController::store
 * @see app/Http/Controllers/AcademicPeriodController.php:50
 * @route '/academic-periods'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\AcademicPeriodController::store
 * @see app/Http/Controllers/AcademicPeriodController.php:50
 * @route '/academic-periods'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\AcademicPeriodController::store
 * @see app/Http/Controllers/AcademicPeriodController.php:50
 * @route '/academic-periods'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\AcademicPeriodController::update
 * @see app/Http/Controllers/AcademicPeriodController.php:59
 * @route '/academic-periods/{academic_period}'
 */
export const update = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put","patch"],
    url: '/academic-periods/{academic_period}',
} satisfies RouteDefinition<["put","patch"]>

/**
* @see \App\Http\Controllers\AcademicPeriodController::update
 * @see app/Http/Controllers/AcademicPeriodController.php:59
 * @route '/academic-periods/{academic_period}'
 */
update.url = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { academic_period: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { academic_period: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    academic_period: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        academic_period: typeof args.academic_period === 'object'
                ? args.academic_period.id
                : args.academic_period,
                }

    return update.definition.url
            .replace('{academic_period}', parsedArgs.academic_period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicPeriodController::update
 * @see app/Http/Controllers/AcademicPeriodController.php:59
 * @route '/academic-periods/{academic_period}'
 */
update.put = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})
/**
* @see \App\Http\Controllers\AcademicPeriodController::update
 * @see app/Http/Controllers/AcademicPeriodController.php:59
 * @route '/academic-periods/{academic_period}'
 */
update.patch = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\AcademicPeriodController::update
 * @see app/Http/Controllers/AcademicPeriodController.php:59
 * @route '/academic-periods/{academic_period}'
 */
    const updateForm = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\AcademicPeriodController::update
 * @see app/Http/Controllers/AcademicPeriodController.php:59
 * @route '/academic-periods/{academic_period}'
 */
        updateForm.put = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
            /**
* @see \App\Http\Controllers\AcademicPeriodController::update
 * @see app/Http/Controllers/AcademicPeriodController.php:59
 * @route '/academic-periods/{academic_period}'
 */
        updateForm.patch = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\AcademicPeriodController::destroy
 * @see app/Http/Controllers/AcademicPeriodController.php:94
 * @route '/academic-periods/{academic_period}'
 */
export const destroy = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/academic-periods/{academic_period}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\AcademicPeriodController::destroy
 * @see app/Http/Controllers/AcademicPeriodController.php:94
 * @route '/academic-periods/{academic_period}'
 */
destroy.url = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { academic_period: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { academic_period: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    academic_period: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        academic_period: typeof args.academic_period === 'object'
                ? args.academic_period.id
                : args.academic_period,
                }

    return destroy.definition.url
            .replace('{academic_period}', parsedArgs.academic_period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicPeriodController::destroy
 * @see app/Http/Controllers/AcademicPeriodController.php:94
 * @route '/academic-periods/{academic_period}'
 */
destroy.delete = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\AcademicPeriodController::destroy
 * @see app/Http/Controllers/AcademicPeriodController.php:94
 * @route '/academic-periods/{academic_period}'
 */
    const destroyForm = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\AcademicPeriodController::destroy
 * @see app/Http/Controllers/AcademicPeriodController.php:94
 * @route '/academic-periods/{academic_period}'
 */
        destroyForm.delete = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
/**
* @see \App\Http\Controllers\AcademicPeriodController::markCurrent
 * @see app/Http/Controllers/AcademicPeriodController.php:68
 * @route '/academic-periods/{academic_period}/mark-current'
 */
export const markCurrent = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: markCurrent.url(args, options),
    method: 'post',
})

markCurrent.definition = {
    methods: ["post"],
    url: '/academic-periods/{academic_period}/mark-current',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AcademicPeriodController::markCurrent
 * @see app/Http/Controllers/AcademicPeriodController.php:68
 * @route '/academic-periods/{academic_period}/mark-current'
 */
markCurrent.url = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { academic_period: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { academic_period: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    academic_period: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        academic_period: typeof args.academic_period === 'object'
                ? args.academic_period.id
                : args.academic_period,
                }

    return markCurrent.definition.url
            .replace('{academic_period}', parsedArgs.academic_period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicPeriodController::markCurrent
 * @see app/Http/Controllers/AcademicPeriodController.php:68
 * @route '/academic-periods/{academic_period}/mark-current'
 */
markCurrent.post = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: markCurrent.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\AcademicPeriodController::markCurrent
 * @see app/Http/Controllers/AcademicPeriodController.php:68
 * @route '/academic-periods/{academic_period}/mark-current'
 */
    const markCurrentForm = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: markCurrent.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\AcademicPeriodController::markCurrent
 * @see app/Http/Controllers/AcademicPeriodController.php:68
 * @route '/academic-periods/{academic_period}/mark-current'
 */
        markCurrentForm.post = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: markCurrent.url(args, options),
            method: 'post',
        })
    
    markCurrent.form = markCurrentForm
/**
* @see \App\Http\Controllers\AcademicPeriodController::generateProjectPeriods
 * @see app/Http/Controllers/AcademicPeriodController.php:103
 * @route '/academic-periods/{academic_period}/generate-project-periods'
 */
export const generateProjectPeriods = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: generateProjectPeriods.url(args, options),
    method: 'post',
})

generateProjectPeriods.definition = {
    methods: ["post"],
    url: '/academic-periods/{academic_period}/generate-project-periods',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AcademicPeriodController::generateProjectPeriods
 * @see app/Http/Controllers/AcademicPeriodController.php:103
 * @route '/academic-periods/{academic_period}/generate-project-periods'
 */
generateProjectPeriods.url = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { academic_period: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { academic_period: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    academic_period: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        academic_period: typeof args.academic_period === 'object'
                ? args.academic_period.id
                : args.academic_period,
                }

    return generateProjectPeriods.definition.url
            .replace('{academic_period}', parsedArgs.academic_period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicPeriodController::generateProjectPeriods
 * @see app/Http/Controllers/AcademicPeriodController.php:103
 * @route '/academic-periods/{academic_period}/generate-project-periods'
 */
generateProjectPeriods.post = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: generateProjectPeriods.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\AcademicPeriodController::generateProjectPeriods
 * @see app/Http/Controllers/AcademicPeriodController.php:103
 * @route '/academic-periods/{academic_period}/generate-project-periods'
 */
    const generateProjectPeriodsForm = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: generateProjectPeriods.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\AcademicPeriodController::generateProjectPeriods
 * @see app/Http/Controllers/AcademicPeriodController.php:103
 * @route '/academic-periods/{academic_period}/generate-project-periods'
 */
        generateProjectPeriodsForm.post = (args: { academic_period: number | { id: number } } | [academic_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: generateProjectPeriods.url(args, options),
            method: 'post',
        })
    
    generateProjectPeriods.form = generateProjectPeriodsForm
const academic_periods = {
    generate: Object.assign(generate, generate),
index: Object.assign(index, index),
store: Object.assign(store, store),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
markCurrent: Object.assign(markCurrent, markCurrent),
generateProjectPeriods: Object.assign(generateProjectPeriods, generateProjectPeriods),
}

export default academic_periods