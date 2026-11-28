import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ProjectPeriodController::index
 * @see app/Http/Controllers/ProjectPeriodController.php:39
 * @route '/project-periods'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/project-periods',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProjectPeriodController::index
 * @see app/Http/Controllers/ProjectPeriodController.php:39
 * @route '/project-periods'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProjectPeriodController::index
 * @see app/Http/Controllers/ProjectPeriodController.php:39
 * @route '/project-periods'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProjectPeriodController::index
 * @see app/Http/Controllers/ProjectPeriodController.php:39
 * @route '/project-periods'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\ProjectPeriodController::store
 * @see app/Http/Controllers/ProjectPeriodController.php:147
 * @route '/project-periods'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/project-periods',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ProjectPeriodController::store
 * @see app/Http/Controllers/ProjectPeriodController.php:147
 * @route '/project-periods'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProjectPeriodController::store
 * @see app/Http/Controllers/ProjectPeriodController.php:147
 * @route '/project-periods'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ProjectPeriodController::show
 * @see app/Http/Controllers/ProjectPeriodController.php:68
 * @route '/project-periods/{project_period}'
 */
export const show = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/project-periods/{project_period}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProjectPeriodController::show
 * @see app/Http/Controllers/ProjectPeriodController.php:68
 * @route '/project-periods/{project_period}'
 */
show.url = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { project_period: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { project_period: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    project_period: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        project_period: typeof args.project_period === 'object'
                ? args.project_period.id
                : args.project_period,
                }

    return show.definition.url
            .replace('{project_period}', parsedArgs.project_period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProjectPeriodController::show
 * @see app/Http/Controllers/ProjectPeriodController.php:68
 * @route '/project-periods/{project_period}'
 */
show.get = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProjectPeriodController::show
 * @see app/Http/Controllers/ProjectPeriodController.php:68
 * @route '/project-periods/{project_period}'
 */
show.head = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\ProjectPeriodController::update
 * @see app/Http/Controllers/ProjectPeriodController.php:169
 * @route '/project-periods/{project_period}'
 */
export const update = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put","patch"],
    url: '/project-periods/{project_period}',
} satisfies RouteDefinition<["put","patch"]>

/**
* @see \App\Http\Controllers\ProjectPeriodController::update
 * @see app/Http/Controllers/ProjectPeriodController.php:169
 * @route '/project-periods/{project_period}'
 */
update.url = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { project_period: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { project_period: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    project_period: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        project_period: typeof args.project_period === 'object'
                ? args.project_period.id
                : args.project_period,
                }

    return update.definition.url
            .replace('{project_period}', parsedArgs.project_period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProjectPeriodController::update
 * @see app/Http/Controllers/ProjectPeriodController.php:169
 * @route '/project-periods/{project_period}'
 */
update.put = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})
/**
* @see \App\Http\Controllers\ProjectPeriodController::update
 * @see app/Http/Controllers/ProjectPeriodController.php:169
 * @route '/project-periods/{project_period}'
 */
update.patch = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\ProjectPeriodController::destroy
 * @see app/Http/Controllers/ProjectPeriodController.php:208
 * @route '/project-periods/{project_period}'
 */
export const destroy = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/project-periods/{project_period}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\ProjectPeriodController::destroy
 * @see app/Http/Controllers/ProjectPeriodController.php:208
 * @route '/project-periods/{project_period}'
 */
destroy.url = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { project_period: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { project_period: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    project_period: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        project_period: typeof args.project_period === 'object'
                ? args.project_period.id
                : args.project_period,
                }

    return destroy.definition.url
            .replace('{project_period}', parsedArgs.project_period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProjectPeriodController::destroy
 * @see app/Http/Controllers/ProjectPeriodController.php:208
 * @route '/project-periods/{project_period}'
 */
destroy.delete = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\ProjectPeriodController::open
 * @see app/Http/Controllers/ProjectPeriodController.php:188
 * @route '/project-periods/{project_period}/open'
 */
export const open = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: open.url(args, options),
    method: 'post',
})

open.definition = {
    methods: ["post"],
    url: '/project-periods/{project_period}/open',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ProjectPeriodController::open
 * @see app/Http/Controllers/ProjectPeriodController.php:188
 * @route '/project-periods/{project_period}/open'
 */
open.url = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { project_period: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { project_period: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    project_period: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        project_period: typeof args.project_period === 'object'
                ? args.project_period.id
                : args.project_period,
                }

    return open.definition.url
            .replace('{project_period}', parsedArgs.project_period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProjectPeriodController::open
 * @see app/Http/Controllers/ProjectPeriodController.php:188
 * @route '/project-periods/{project_period}/open'
 */
open.post = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: open.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ProjectPeriodController::close
 * @see app/Http/Controllers/ProjectPeriodController.php:201
 * @route '/project-periods/{project_period}/close'
 */
export const close = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: close.url(args, options),
    method: 'post',
})

close.definition = {
    methods: ["post"],
    url: '/project-periods/{project_period}/close',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ProjectPeriodController::close
 * @see app/Http/Controllers/ProjectPeriodController.php:201
 * @route '/project-periods/{project_period}/close'
 */
close.url = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { project_period: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { project_period: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    project_period: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        project_period: typeof args.project_period === 'object'
                ? args.project_period.id
                : args.project_period,
                }

    return close.definition.url
            .replace('{project_period}', parsedArgs.project_period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProjectPeriodController::close
 * @see app/Http/Controllers/ProjectPeriodController.php:201
 * @route '/project-periods/{project_period}/close'
 */
close.post = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: close.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ProjectPeriodController::proposeDistribution
 * @see app/Http/Controllers/ProjectPeriodController.php:223
 * @route '/project-periods/{project_period}/distribute/propose'
 */
export const proposeDistribution = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: proposeDistribution.url(args, options),
    method: 'post',
})

proposeDistribution.definition = {
    methods: ["post"],
    url: '/project-periods/{project_period}/distribute/propose',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ProjectPeriodController::proposeDistribution
 * @see app/Http/Controllers/ProjectPeriodController.php:223
 * @route '/project-periods/{project_period}/distribute/propose'
 */
proposeDistribution.url = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { project_period: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { project_period: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    project_period: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        project_period: typeof args.project_period === 'object'
                ? args.project_period.id
                : args.project_period,
                }

    return proposeDistribution.definition.url
            .replace('{project_period}', parsedArgs.project_period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProjectPeriodController::proposeDistribution
 * @see app/Http/Controllers/ProjectPeriodController.php:223
 * @route '/project-periods/{project_period}/distribute/propose'
 */
proposeDistribution.post = (args: { project_period: number | { id: number } } | [project_period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: proposeDistribution.url(args, options),
    method: 'post',
})
const ProjectPeriodController = { index, store, show, update, destroy, open, close, proposeDistribution }

export default ProjectPeriodController