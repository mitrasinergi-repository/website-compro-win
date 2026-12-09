<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Models\UserGroup;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserGroupController extends Controller
{
    // GET /api/admin/usergroup
    public function index()
    {
        $groups = UserGroup::withCount(['users', 'permissions'])
            ->orderBy('id')
            ->get();

        $allPermission = Permission::orderBy('module')
            ->orderBy('id')
            ->get()
            ->groupBy('module');

        return response()->json([
            'groups' => $groups,
            'permissions' => $allPermission,
        ]);
    }

    // GET /api/admin/usergroup/get_by_id
    public function get_by_id(Request $request)
    {
        $id = $request->validate(['id' => 'required|integer'])['id'];
        $group = UserGroup::with('permissions:id,module,route')->findOrFail($id);

        return response()->json([
            'group' => $group,
            'permission_ids' => $group->permissions->pluck('id'),
        ]);
    }

    // POST /api/admin/usergroup/add
    public function add(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100|unique:user_groups,name',
            'description' => 'nullable|string|max:255',
            'permission_ids' => 'nullable|array',
            'permission_ids.*' => 'integer|exists:permissions,id',
        ]);

        $group = UserGroup::create([
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
        ]);

        $group->permissions()->sync($data['permission_ids'] ?? []);

        return response()->json([
            'message' => 'Group berhasil ditambahkan.',
            'data' => $group,
        ], 201);
    }

    // POST /api/admin/usergroup/edit
    public function edit(Request $request)
    {
        $id = $request->validate(['id' => 'required|integer'])['id'];
        $group = UserGroup::findOrFail($id);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('user_groups', 'name')->ignore($group->id)],
            'description' => 'nullable|string|max:255',
            'permission_ids' => 'nullable|array',
            'permission_ids.*' => 'integer|exists:permissions,id',
        ]);

        $group->update([
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
        ]);

        $group->permissions()->sync($data['permission_ids'] ?? []);

        return response()->json([
            'message' => 'Group berhasil diperbarui.',
            'data' => $group,
        ]);
    }

    // POST /api/admin/usergroup/delete
    public function delete(Request $request)
    {
        $id = $request->validate(['id' => 'required|integer'])['id'];

        if ((int) $id === 1) {
            return response()->json(['message' => 'Group Super Admin tidak dapat dihapus.'], 422);
        }

        $group = UserGroup::findOrFail($id);

        if ($group->users()->exists()) {
            return response()->json(['message' => 'Group masih memiliki user, tidak dapat dihapus.'], 422);
        }

        $group->permissions()->detach();
        $group->delete();

        return response()->json(['message' => 'Group berhasil dihapus.']);
    }
}