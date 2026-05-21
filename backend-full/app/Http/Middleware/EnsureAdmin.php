<?php

namespace App\Http\Middleware;

use App\Models\Customer;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        /** @var Customer|null $customer */
        $customer = $request->user();

        if (! $customer || ! $customer->isAdmin()) {
            return response()->json(['message' => 'Admin access required.'], 403);
        }

        return $next($request);
    }
}
