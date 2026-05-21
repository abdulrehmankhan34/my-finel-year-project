<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Customer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

trait AuthorizesCustomerAccess
{
    protected function authorizeCustomerAccess(Request $request, Customer $customer): ?JsonResponse
    {
        /** @var Customer $authUser */
        $authUser = $request->user();

        if ($authUser->isAdmin() || $authUser->id === $customer->id) {
            return null;
        }

        return response()->json(['message' => 'You can only access your own account.'], 403);
    }

    protected function authorizeCustomerId(Request $request, int $customerId): ?JsonResponse
    {
        /** @var Customer $authUser */
        $authUser = $request->user();

        if ($authUser->isAdmin() || $authUser->id === $customerId) {
            return null;
        }

        return response()->json(['message' => 'You can only perform this action on your own account.'], 403);
    }
}
