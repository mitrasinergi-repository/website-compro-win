<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\UserGroup;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    // GET /api/admin/users
    public function index(): JsonResponse
    {
        $users = User::with('group')
            ->orderByDesc('id')
            ->get()
            ->map(function (User $u) {
                return [
                    'id' => $u->id,
                    'name' => $u->name,
                    'username' => $u->username,
                    'phone' => $u->phone ?? '-',
                    'group_id' => $u->group_id,
                    'group_name' => $u->group ? $u->group->name : '-',
                    'photo' => ! empty($u->photo) ? asset('storage/' . $u->photo) : null,
                    'is_active' => (bool) $u->is_active,
                    'created_at' => $u->created_at?->format('Y-m-d H:i'),
                ];
            });

        $groups = UserGroup::select('id', 'name')
            ->orderBy('id')
            ->get();

        return response()->json([
            'users' => $users,
            'groups' => $groups,
        ]);
    }

    // GET /api/admin/users/get_by_id
    public function get_by_id(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:users,id'])['id'];
        $user = User::with('group')->findOrFail($id);

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'phone' => $user->phone ?? '',
                'group_id' => $user->group_id,
                'group_name' => $user->group?->name,
                'photo' => ! empty($user->photo) ? asset('storage/' . $user->photo) : null,
                'is_active' => (bool) $user->is_active,
            ],
        ]);
    }

    // POST /api/admin/users/add
    public function add(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:150',
            'username' => 'required|string|max:100|unique:users,username',
            'password' => 'required|string|min:6',
            'group_id' => 'required|integer|exists:user_groups,id',
            'phone' => 'nullable|string|max:30',
            'is_active' => 'nullable',
            'photo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $payload = [
            'name' => $validated['name'],
            'username' => $validated['username'],
            'password' => $validated['password'],
            'group_id' => $validated['group_id'],
            'is_active' => $request->boolean('is_active', true),
        ];

        if (Schema::hasColumn('users', 'phone')) {
            $payload['phone'] = $validated['phone'] ?? null;
        }

        if ($request->hasFile('photo') && Schema::hasColumn('users', 'photo')) {
            $payload['photo'] = $request->file('photo')->store('users', 'public');
        }

        $user = User::create($payload);

        return response()->json([
            'message' => 'User berhasil ditambahkan.',
            'data' => $user,
        ], 201);
    }

    // POST /api/admin/users/edit
    public function edit(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:users,id'])['id'];
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:150',
            'username' => ['required', 'string', 'max:100', Rule::unique('users', 'username')->ignore($user->id)],
            'password' => 'nullable|string|min:6',
            'group_id' => 'required|integer|exists:user_groups,id',
            'phone' => 'nullable|string|max:30',
            'is_active' => 'nullable',
            'photo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $isActive = $request->boolean('is_active', true);

        if ((int) $user->id === (int) $request->user()->id && ! $isActive) {
            return response()->json([
                'message' => 'Anda tidak dapat menonaktifkan akun yang sedang digunakan.',
            ], 422);
        }

        if ($request->hasFile('photo') && Schema::hasColumn('users', 'photo')) {
            if (! empty($user->photo) && Storage::disk('public')->exists($user->photo)) {
                Storage::disk('public')->delete($user->photo);
            }
            $user->photo = $request->file('photo')->store('users', 'public');
        }

        $user->name = $validated['name'];
        $user->username = $validated['username'];
        $user->group_id = $validated['group_id'];
        $user->is_active = $isActive;

        if (Schema::hasColumn('users', 'phone')) {
            $user->phone = $validated['phone'] ?? null;
        }

        if (! empty($validated['password'])) {
            $user->password = $validated['password'];
        }

        $user->save();

        return response()->json([
            'message' => 'Data user berhasil diperbarui.',
            'data' => $user,
        ]);
    }

    // POST /api/admin/users/delete
    public function delete(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:users,id'])['id'];

        if ((int) $id === (int) $request->user()->id) {
            return response()->json([
                'message' => 'Anda tidak dapat menghapus akun yang sedang digunakan.',
            ], 422);
        }

        $user = User::findOrFail($id);

        if (! empty($user->photo) && Storage::disk('public')->exists($user->photo)) {
            Storage::disk('public')->delete($user->photo);
        }

        $user->delete();

        return response()->json([
            'message' => 'User berhasil dihapus.',
        ]);
    }
}