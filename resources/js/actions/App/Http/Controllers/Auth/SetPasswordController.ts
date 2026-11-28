import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Auth\SetPasswordController::create
 * @see app/Http/Controllers/Auth/SetPasswordController.php:20
 * @route '/set-password/{token}'
 */
export const create = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(args, options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/set-password/{token}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Auth\SetPasswordController::create
 * @see app/Http/Controllers/Auth/SetPasswordController.php:20
 * @route '/set-password/{token}'
 */
create.url = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { token: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    token: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        token: args.token,
                }

    return create.definition.url
            .replace('{token}', parsedArgs.token.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\SetPasswordController::create
 * @see app/Http/Controllers/Auth/SetPasswordController.php:20
 * @route '/set-password/{token}'
 */
create.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Auth\SetPasswordController::create
 * @see app/Http/Controllers/Auth/SetPasswordController.php:20
 * @route '/set-password/{token}'
 */
create.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Auth\SetPasswordController::store
 * @see app/Http/Controllers/Auth/SetPasswordController.php:41
 * @route '/set-password'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/set-password',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Auth\SetPasswordController::store
 * @see app/Http/Controllers/Auth/SetPasswordController.php:41
 * @route '/set-password'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\SetPasswordController::store
 * @see app/Http/Controllers/Auth/SetPasswordController.php:41
 * @route '/set-password'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})
const SetPasswordController = { create, store }

export default SetPasswordController