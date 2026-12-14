<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProjectCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectCategoryController extends Controller
{
    // GET /api/admin/project_category
    public function index(): JsonResponse
    {
        $categories = ProjectCategory::withCount('projects')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'categories' => $categories,
        ]);
    }

    // GET /api/admin/project_category/get_by_id
    public function get_by_id(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'id' => ['required', 'integer', 'exists:project_categories,id'],
        ]);

        $category = ProjectCategory::findOrFail($validated['id']);

        return response()->json([
            'category' => $category,
        ]);
    }

    // POST /api/admin/project_category/add
    public function add(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'name_en' => ['nullable', 'string', 'max:120'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $category = ProjectCategory::create([
            'name' => $validated['name'],
            'name_en' => $validated['name_en'] ?? null,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
        ]);

        return response()->json([
            'message' => 'Kategori proyek berhasil ditambahkan.',
            'data' => $category,
        ], 201);
    }

    // POST /api/admin/project_category/edit
    public function edit(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'id' => ['required', 'integer', 'exists:project_categories,id'],
            'name' => ['required', 'string', 'max:120'],
            'name_en' => ['nullable', 'string', 'max:120'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $category = ProjectCategory::findOrFail($validated['id']);
        $category->update([
            'name' => $validated['name'],
            'name_en' => $validated['name_en'] ?? null,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
        ]);

        return response()->json([
            'message' => 'Kategori proyek berhasil diperbarui.',
            'data' => $category,
        ]);
    }

    // POST /api/admin/project_category/delete
    public function delete(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'id' => ['required', 'integer', 'exists:project_categories,id'],
        ]);

        $category = ProjectCategory::findOrFail($validated['id']);
        $category->delete();

        return response()->json([
            'message' => 'Kategori proyek berhasil dihapus.',
        ]);
    }
}