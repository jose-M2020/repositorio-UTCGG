import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentLifecycleController::graduateStage
 * @see app/Http/Controllers/StudentLifecycleController.php:24
 * @route '/users/{user}/student-lifecycle/graduate-stage'
 */
export const graduateStage = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: graduateStage.url(args, options),
    method: 'post',
})

graduateStage.definition = {
    methods: ["post"],
    url: '/users/{user}/student-lifecycle/graduate-stage',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentLifecycleController::graduateStage
 * @see app/Http/Controllers/StudentLifecycleController.php:24
 * @route '/users/{user}/student-lifecycle/graduate-stage'
 */
graduateStage.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { user: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { user: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    user: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        user: typeof args.user === 'object'
                ? args.user.id
                : args.user,
                }

    return graduateStage.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentLifecycleController::graduateStage
 * @see app/Http/Controllers/StudentLifecycleController.php:24
 * @route '/users/{user}/student-lifecycle/graduate-stage'
 */
graduateStage.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: graduateStage.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentLifecycleController::graduateStage
 * @see app/Http/Controllers/StudentLifecycleController.php:24
 * @route '/users/{user}/student-lifecycle/graduate-stage'
 */
    const graduateStageForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: graduateStage.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentLifecycleController::graduateStage
 * @see app/Http/Controllers/StudentLifecycleController.php:24
 * @route '/users/{user}/student-lifecycle/graduate-stage'
 */
        graduateStageForm.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: graduateStage.url(args, options),
            method: 'post',
        })
    
    graduateStage.form = graduateStageForm
/**
* @see \App\Http\Controllers\StudentLifecycleController::titleStage
 * @see app/Http/Controllers/StudentLifecycleController.php:39
 * @route '/users/{user}/student-lifecycle/title-stage'
 */
export const titleStage = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: titleStage.url(args, options),
    method: 'post',
})

titleStage.definition = {
    methods: ["post"],
    url: '/users/{user}/student-lifecycle/title-stage',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentLifecycleController::titleStage
 * @see app/Http/Controllers/StudentLifecycleController.php:39
 * @route '/users/{user}/student-lifecycle/title-stage'
 */
titleStage.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { user: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { user: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    user: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        user: typeof args.user === 'object'
                ? args.user.id
                : args.user,
                }

    return titleStage.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentLifecycleController::titleStage
 * @see app/Http/Controllers/StudentLifecycleController.php:39
 * @route '/users/{user}/student-lifecycle/title-stage'
 */
titleStage.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: titleStage.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentLifecycleController::titleStage
 * @see app/Http/Controllers/StudentLifecycleController.php:39
 * @route '/users/{user}/student-lifecycle/title-stage'
 */
    const titleStageForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: titleStage.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentLifecycleController::titleStage
 * @see app/Http/Controllers/StudentLifecycleController.php:39
 * @route '/users/{user}/student-lifecycle/title-stage'
 */
        titleStageForm.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: titleStage.url(args, options),
            method: 'post',
        })
    
    titleStage.form = titleStageForm
/**
* @see \App\Http\Controllers\StudentLifecycleController::temporaryLeave
 * @see app/Http/Controllers/StudentLifecycleController.php:54
 * @route '/users/{user}/student-lifecycle/temporary-leave'
 */
export const temporaryLeave = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: temporaryLeave.url(args, options),
    method: 'post',
})

temporaryLeave.definition = {
    methods: ["post"],
    url: '/users/{user}/student-lifecycle/temporary-leave',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentLifecycleController::temporaryLeave
 * @see app/Http/Controllers/StudentLifecycleController.php:54
 * @route '/users/{user}/student-lifecycle/temporary-leave'
 */
temporaryLeave.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { user: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { user: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    user: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        user: typeof args.user === 'object'
                ? args.user.id
                : args.user,
                }

    return temporaryLeave.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentLifecycleController::temporaryLeave
 * @see app/Http/Controllers/StudentLifecycleController.php:54
 * @route '/users/{user}/student-lifecycle/temporary-leave'
 */
temporaryLeave.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: temporaryLeave.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentLifecycleController::temporaryLeave
 * @see app/Http/Controllers/StudentLifecycleController.php:54
 * @route '/users/{user}/student-lifecycle/temporary-leave'
 */
    const temporaryLeaveForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: temporaryLeave.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentLifecycleController::temporaryLeave
 * @see app/Http/Controllers/StudentLifecycleController.php:54
 * @route '/users/{user}/student-lifecycle/temporary-leave'
 */
        temporaryLeaveForm.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: temporaryLeave.url(args, options),
            method: 'post',
        })
    
    temporaryLeave.form = temporaryLeaveForm
/**
* @see \App\Http\Controllers\StudentLifecycleController::drop
 * @see app/Http/Controllers/StudentLifecycleController.php:74
 * @route '/users/{user}/student-lifecycle/drop'
 */
export const drop = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: drop.url(args, options),
    method: 'post',
})

drop.definition = {
    methods: ["post"],
    url: '/users/{user}/student-lifecycle/drop',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentLifecycleController::drop
 * @see app/Http/Controllers/StudentLifecycleController.php:74
 * @route '/users/{user}/student-lifecycle/drop'
 */
drop.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { user: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { user: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    user: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        user: typeof args.user === 'object'
                ? args.user.id
                : args.user,
                }

    return drop.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentLifecycleController::drop
 * @see app/Http/Controllers/StudentLifecycleController.php:74
 * @route '/users/{user}/student-lifecycle/drop'
 */
drop.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: drop.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentLifecycleController::drop
 * @see app/Http/Controllers/StudentLifecycleController.php:74
 * @route '/users/{user}/student-lifecycle/drop'
 */
    const dropForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: drop.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentLifecycleController::drop
 * @see app/Http/Controllers/StudentLifecycleController.php:74
 * @route '/users/{user}/student-lifecycle/drop'
 */
        dropForm.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: drop.url(args, options),
            method: 'post',
        })
    
    drop.form = dropForm
/**
* @see \App\Http\Controllers\StudentLifecycleController::resume
 * @see app/Http/Controllers/StudentLifecycleController.php:94
 * @route '/users/{user}/student-lifecycle/resume'
 */
export const resume = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resume.url(args, options),
    method: 'post',
})

resume.definition = {
    methods: ["post"],
    url: '/users/{user}/student-lifecycle/resume',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentLifecycleController::resume
 * @see app/Http/Controllers/StudentLifecycleController.php:94
 * @route '/users/{user}/student-lifecycle/resume'
 */
resume.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { user: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { user: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    user: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        user: typeof args.user === 'object'
                ? args.user.id
                : args.user,
                }

    return resume.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentLifecycleController::resume
 * @see app/Http/Controllers/StudentLifecycleController.php:94
 * @route '/users/{user}/student-lifecycle/resume'
 */
resume.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resume.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentLifecycleController::resume
 * @see app/Http/Controllers/StudentLifecycleController.php:94
 * @route '/users/{user}/student-lifecycle/resume'
 */
    const resumeForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: resume.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentLifecycleController::resume
 * @see app/Http/Controllers/StudentLifecycleController.php:94
 * @route '/users/{user}/student-lifecycle/resume'
 */
        resumeForm.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: resume.url(args, options),
            method: 'post',
        })
    
    resume.form = resumeForm
const studentLifecycle = {
    graduateStage: Object.assign(graduateStage, graduateStage),
titleStage: Object.assign(titleStage, titleStage),
temporaryLeave: Object.assign(temporaryLeave, temporaryLeave),
drop: Object.assign(drop, drop),
resume: Object.assign(resume, resume),
}

export default studentLifecycle