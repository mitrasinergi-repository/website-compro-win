<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MenuController extends Controller
{
    // GET /api/admin/menus
    public function index(): JsonResponse
    {
        $menus = Menu::with(['children' => function ($q) {
            $q->orderBy('sort_order')->orderBy('id');
        }])
            ->whereNull('parent_id')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $parentOptions = Menu::whereNull('parent_id')
            ->where('is_dropdown', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id', 'title']);

        return response()->json([
            'menus' => $menus,
            'parent_options' => $parentOptions,
        ]);
    }

    // GET /api/admin/menus/get_by_id
    public function get_by_id(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:menus,id'])['id'];
        $menu = Menu::findOrFail($id);

        return response()->json([
            'menu' => $menu,
        ]);
    }

    // POST /api/admin/menus/add
    public function add(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => 'required|string|max:100',
            'route' => 'nullable|string|max:150',
            'icon' => 'nullable|string|max:100',
            'is_dropdown' => 'nullable|boolean',
            'parent_id' => 'nullable|integer|exists:menus,id',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'nullable|boolean',
        ]);

        $isDropdown = $request->boolean('is_dropdown', false);
        $parentId = $isDropdown ? null : ($data['parent_id'] ?? null);

        $menu = Menu::create([
            'title' => $data['title'],
            'route' => $isDropdown ? null : ($data['route'] ?? null),
            'icon' => $data['icon'] ?? null,
            'is_dropdown' => $isDropdown,
            'parent_id' => $parentId,
            'sort_order' => $data['sort_order'] ?? 0,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return response()->json([
            'message' => 'Menu berhasil ditambahkan.',
            'data' => $menu,
        ], 201);
    }

    // POST /api/admin/menus/edit
    public function edit(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:menus,id'])['id'];
        $menu = Menu::findOrFail($id);

        $data = $request->validate([
            'title' => 'required|string|max:100',
            'route' => 'nullable|string|max:150',
            'icon' => 'nullable|string|max:100',
            'is_dropdown' => 'nullable|boolean',
            'parent_id' => 'nullable|integer|exists:menus,id',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'nullable|boolean',
        ]);

        $isDropdown = $request->boolean('is_dropdown', false);
        $parentId = $isDropdown ? null : ($data['parent_id'] ?? null);

        if ($parentId && (int) $parentId === (int) $menu->id) {
            return response()->json([
                'message' => 'Menu tidak dapat menjadi parent bagi dirinya sendiri.',
            ], 422);
        }

        $menu->update([
            'title' => $data['title'],
            'route' => $isDropdown ? null : ($data['route'] ?? null),
            'icon' => $data['icon'] ?? null,
            'is_dropdown' => $isDropdown,
            'parent_id' => $parentId,
            'sort_order' => $data['sort_order'] ?? 0,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return response()->json([
            'message' => 'Menu berhasil diperbarui.',
            'data' => $menu,
        ]);
    }

    // POST /api/admin/menus/delete
    public function delete(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:menus,id'])['id'];
        $menu = Menu::findOrFail($id);

        if ($menu->children()->exists()) {
            return response()->json([
                'message' => 'Menu induk tidak dapat dihapus karena masih memiliki sub-menu.',
            ], 422);
        }

        $menu->delete();

        return response()->json([
            'message' => 'Menu berhasil dihapus.',
        ]);
    }
}