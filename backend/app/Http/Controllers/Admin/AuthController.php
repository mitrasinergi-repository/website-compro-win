<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\Menu;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        // Mendukung login via username maupun email
        $loginField = filter_var($credentials['username'], FILTER_VALIDATE_EMAIL) ? 'email' : 'username';
        $user = User::with('group')->where($loginField, $credentials['username'])->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            return response()->json([
                'message' => 'Username atau password salah.',
            ], 401);
        }

        if (! $user->is_active) {
            return response()->json([
                'message' => 'Akun Anda dinonaktifkan. Hubungi administrator.',
            ], 403);
        }

        $plainToken = Str::random(64);

        DB::table('personal_access_tokens')->insert([
            'user_id' => $user->id,
            'name' => 'admin-web',
            'token' => hash('sha256', $plainToken),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Login berhasil.',
            'token' => $plainToken,
            'user' => new UserResource($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $plainToken = $request->bearerToken();

        if ($plainToken) {
            DB::table('personal_access_tokens')
                ->where('token', hash('sha256', $plainToken))
                ->delete();
        }

        return response()->json([
            'success' => true,
            'message' => 'Logout berhasil.',
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load('group');
        $permissions = $user->permissionRoutes();
        $isSuperAdmin = (int) $user->group_id === 1;

        $allMenus = Menu::with(['children' => function ($q) {
            $q->where('is_active', true)->orderBy('sort_order')->orderBy('id');
        }])
            ->whereNull('parent_id')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $menus = $allMenus->map(function ($menu) use ($permissions, $isSuperAdmin) {
            if ($menu->is_dropdown) {
                $filteredChildren = $menu->children->filter(function ($child) use ($permissions, $isSuperAdmin) {
                    return $isSuperAdmin || ($child->route && in_array(trim($child->route, '/'), $permissions, true));
                })->values()->map(fn ($child) => [
                    'id' => $child->id,
                    'title' => $child->title,
                    'route' => $child->route,
                    'icon' => $child->icon,
                    'is_dropdown' => false,
                    'children' => [],
                ]);

                if ($filteredChildren->isEmpty()) {
                    return null;
                }

                return [
                    'id' => $menu->id,
                    'title' => $menu->title,
                    'route' => $menu->route,
                    'icon' => $menu->icon,
                    'is_dropdown' => true,
                    'children' => $filteredChildren,
                ];
            }

            $allowed = $isSuperAdmin || ($menu->route && in_array(trim($menu->route, '/'), $permissions, true));
            if (! $allowed) {
                return null;
            }

            return [
                'id' => $menu->id,
                'title' => $menu->title,
                'route' => $menu->route,
                'icon' => $menu->icon,
                'is_dropdown' => false,
                'children' => [],
            ];
        })->filter()->values();

        return response()->json([
            'user' => new UserResource($user),
            'permissions' => $permissions,
            'menus' => $menus,
        ]);
    }
}