import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\AccountSettingsController::profile
 * @see app/Http/Controllers/AccountSettingsController.php:34
 * @route '/account/settings/profile'
 */
export const profile = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: profile.url(options),
    method: 'patch',
})

profile.definition = {
    methods: ["patch"],
    url: '/account/settings/profile',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\AccountSettingsController::profile
 * @see app/Http/Controllers/AccountSettingsController.php:34
 * @route '/account/settings/profile'
 */
profile.url = (options?: RouteQueryOptions) => {
    return profile.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AccountSettingsController::profile
 * @see app/Http/Controllers/AccountSettingsController.php:34
 * @route '/account/settings/profile'
 */
profile.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: profile.url(options),
    method: 'patch',
})
const settings = {
    profile: Object.assign(profile, profile),
}

export default settings