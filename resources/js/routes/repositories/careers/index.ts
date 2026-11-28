import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\RepositoryCareerController::store
 * @see app/Http/Controllers/RepositoryCareerController.php:23
 * @route '/account/repositories/{repository}/careers'
 */
export const store = (args: { repository: string | { slug: string } } | [repository: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/account/repositories/{repository}/careers',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\RepositoryCareerController::store
 * @see app/Http/Controllers/RepositoryCareerController.php:23
 * @route '/account/repositories/{repository}/careers'
 */
store.url = (args: { repository: string | { slug: string } } | [repository: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { repository: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'slug' in args) {
            args = { repository: args.slug }
        }
    
    if (Array.isArray(args)) {
        args = {
                    repository: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        repository: typeof args.repository === 'object'
                ? args.repository.slug
                : args.repository,
                }

    return store.definition.url
            .replace('{repository}', parsedArgs.repository.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\RepositoryCareerController::store
 * @see app/Http/Controllers/RepositoryCareerController.php:23
 * @route '/account/repositories/{repository}/careers'
 */
store.post = (args: { repository: string | { slug: string } } | [repository: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\RepositoryCareerController::store
 * @see app/Http/Controllers/RepositoryCareerController.php:23
 * @route '/account/repositories/{repository}/careers'
 */
    const storeForm = (args: { repository: string | { slug: string } } | [repository: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\RepositoryCareerController::store
 * @see app/Http/Controllers/RepositoryCareerController.php:23
 * @route '/account/repositories/{repository}/careers'
 */
        storeForm.post = (args: { repository: string | { slug: string } } | [repository: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\RepositoryCareerController::destroy
 * @see app/Http/Controllers/RepositoryCareerController.php:35
 * @route '/account/repositories/{repository}/careers/{repository_career}'
 */
export const destroy = (args: { repository: string | { slug: string }, repository_career: string | number | { id: string | number } } | [repository: string | { slug: string }, repository_career: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/account/repositories/{repository}/careers/{repository_career}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\RepositoryCareerController::destroy
 * @see app/Http/Controllers/RepositoryCareerController.php:35
 * @route '/account/repositories/{repository}/careers/{repository_career}'
 */
destroy.url = (args: { repository: string | { slug: string }, repository_career: string | number | { id: string | number } } | [repository: string | { slug: string }, repository_career: string | number | { id: string | number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    repository: args[0],
                    repository_career: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        repository: typeof args.repository === 'object'
                ? args.repository.slug
                : args.repository,
                                repository_career: typeof args.repository_career === 'object'
                ? args.repository_career.id
                : args.repository_career,
                }

    return destroy.definition.url
            .replace('{repository}', parsedArgs.repository.toString())
            .replace('{repository_career}', parsedArgs.repository_career.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\RepositoryCareerController::destroy
 * @see app/Http/Controllers/RepositoryCareerController.php:35
 * @route '/account/repositories/{repository}/careers/{repository_career}'
 */
destroy.delete = (args: { repository: string | { slug: string }, repository_career: string | number | { id: string | number } } | [repository: string | { slug: string }, repository_career: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\RepositoryCareerController::destroy
 * @see app/Http/Controllers/RepositoryCareerController.php:35
 * @route '/account/repositories/{repository}/careers/{repository_career}'
 */
    const destroyForm = (args: { repository: string | { slug: string }, repository_career: string | number | { id: string | number } } | [repository: string | { slug: string }, repository_career: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\RepositoryCareerController::destroy
 * @see app/Http/Controllers/RepositoryCareerController.php:35
 * @route '/account/repositories/{repository}/careers/{repository_career}'
 */
        destroyForm.delete = (args: { repository: string | { slug: string }, repository_career: string | number | { id: string | number } } | [repository: string | { slug: string }, repository_career: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const careers = {
    store: Object.assign(store, store),
destroy: Object.assign(destroy, destroy),
}

export default careers