import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\AcademicCalendarController::index
 * @see app/Http/Controllers/AcademicCalendarController.php:28
 * @route '/academic/calendar'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/academic/calendar',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AcademicCalendarController::index
 * @see app/Http/Controllers/AcademicCalendarController.php:28
 * @route '/academic/calendar'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicCalendarController::index
 * @see app/Http/Controllers/AcademicCalendarController.php:28
 * @route '/academic/calendar'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AcademicCalendarController::index
 * @see app/Http/Controllers/AcademicCalendarController.php:28
 * @route '/academic/calendar'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AcademicCalendarController::institutionalTimeline
 * @see app/Http/Controllers/AcademicCalendarController.php:59
 * @route '/api/academic/calendar'
 */
export const institutionalTimeline = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: institutionalTimeline.url(options),
    method: 'get',
})

institutionalTimeline.definition = {
    methods: ["get","head"],
    url: '/api/academic/calendar',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AcademicCalendarController::institutionalTimeline
 * @see app/Http/Controllers/AcademicCalendarController.php:59
 * @route '/api/academic/calendar'
 */
institutionalTimeline.url = (options?: RouteQueryOptions) => {
    return institutionalTimeline.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicCalendarController::institutionalTimeline
 * @see app/Http/Controllers/AcademicCalendarController.php:59
 * @route '/api/academic/calendar'
 */
institutionalTimeline.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: institutionalTimeline.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AcademicCalendarController::institutionalTimeline
 * @see app/Http/Controllers/AcademicCalendarController.php:59
 * @route '/api/academic/calendar'
 */
institutionalTimeline.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: institutionalTimeline.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AcademicCalendarController::careerCurriculumTimeline
 * @see app/Http/Controllers/AcademicCalendarController.php:84
 * @route '/careers/{career}/curriculum'
 */
export const careerCurriculumTimeline = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: careerCurriculumTimeline.url(args, options),
    method: 'get',
})

careerCurriculumTimeline.definition = {
    methods: ["get","head"],
    url: '/careers/{career}/curriculum',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AcademicCalendarController::careerCurriculumTimeline
 * @see app/Http/Controllers/AcademicCalendarController.php:84
 * @route '/careers/{career}/curriculum'
 */
careerCurriculumTimeline.url = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return careerCurriculumTimeline.definition.url
            .replace('{career}', parsedArgs.career.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicCalendarController::careerCurriculumTimeline
 * @see app/Http/Controllers/AcademicCalendarController.php:84
 * @route '/careers/{career}/curriculum'
 */
careerCurriculumTimeline.get = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: careerCurriculumTimeline.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AcademicCalendarController::careerCurriculumTimeline
 * @see app/Http/Controllers/AcademicCalendarController.php:84
 * @route '/careers/{career}/curriculum'
 */
careerCurriculumTimeline.head = (args: { career: number | { id: number } } | [career: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: careerCurriculumTimeline.url(args, options),
    method: 'head',
})
const calendar = {
    index: Object.assign(index, index),
institutionalTimeline: Object.assign(institutionalTimeline, institutionalTimeline),
careerCurriculumTimeline: Object.assign(careerCurriculumTimeline, careerCurriculumTimeline),
}

export default calendar