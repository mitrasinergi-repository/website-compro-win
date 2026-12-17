<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\GalleryCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GalleryCategoryController extends Controller
{
    public function data(): JsonResponse
    {
        return response()->json(
            GalleryCategory::orderBy('sort_order')->orderBy('id')->get()
        );
    }

    public function add(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:100|unique:gallery_categories,name',
            'name_en' => 'nullable|string|max:100',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $order = isset($data['sort_order']) && $data['sort_order'] !== ''
            ? (int) $data['sort_order']
            : ((int) (GalleryCategory::max('sort_order') ?? 0) + 1);

        $cat = GalleryCategory::create([
            'name' => $data['name'],
            'name_en' => $data['name_en'] ?? null,
            'sort_order' => $order,
        ]);

        return response()->json([
            'message' => 'Kategori galeri ditambahkan.',
            'data' => $cat,
        ], 201);
    }

    public function edit(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:gallery_categories,id'])['id'];
        $cat = GalleryCategory::findOrFail($id);

        $data = $request->validate([
            'name' => 'required|string|max:100|unique:gallery_categories,name,' . $cat->id,
            'name_en' => 'nullable|string|max:100',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $cat->update([
            'name' => $data['name'],
            'name_en' => $data['name_en'] ?? null,
            'sort_order' => $data['sort_order'] ?? $cat->sort_order,
        ]);

        return response()->json([
            'message' => 'Kategori galeri diperbarui.',
            'data' => $cat->fresh(),
        ]);
    }

    public function delete(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:gallery_categories,id'])['id'];
        $cat = GalleryCategory::findOrFail($id);

        if ($cat->galleries()->exists()) {
            return response()->json([
                'message' => 'Kategori masih digunakan oleh foto galeri, tidak dapat dihapus.',
            ], 422);
        }

        $cat->delete();

        return response()->json([
            'message' => 'Kategori galeri dihapus.',
        ]);
    }
}