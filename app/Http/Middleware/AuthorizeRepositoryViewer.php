<?php

namespace App\Http\Middleware;

use App\Models\Repository;
use App\Services\Repositories\RepositoryAccess;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Read-only access to a project; see AuthorizeMember for changing it. */
class AuthorizeRepositoryViewer
{
    public function __construct(
        private readonly RepositoryAccess $access,
    ) {}

    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $repository = $request->route('repository');

        abort_unless(
            $user && $repository instanceof Repository && $this->access->canView($user, $repository),
            403,
        );

        return $next($request);
    }
}
