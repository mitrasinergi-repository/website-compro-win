<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || ! $user->is_active) {
            return $this->deny($request, 'Akun tidak aktif.');
        }

        $path = preg_replace('#^/?api/#', '', $request->path());

        // Normalisasi parameter ID
        $path = preg_replace('#/\d+(?=/|$)#', '/{id}', $path);

        // Resolusi permission untuk contact banner
        if (str_starts_with($path, 'contact_banner') && $request->has('page')) {
            $page = trim((string) $request->input('page'));
            $permPath = "contact_banner/update_{$page}";
            if (! $user->canAccess($permPath)) {
                return $this->deny($request, 'Anda tidak memiliki akses.');
            }

            return $next($request);
        }

        if (! $user->canAccess($path)) {
            return $this->deny($request, 'Anda tidak memiliki akses.');
        }

        return $next($request);
    }

    private function deny(Request $request, string $message): Response
    {
        if ($request->expectsJson()) {
            return response()->json(['message' => $message], 403);
        }

        abort(403, $message);
    }
}