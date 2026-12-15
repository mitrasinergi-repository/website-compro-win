<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProductCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductCategoryController extends Controller
{
    // GET /api/admin/product_category/data
    public function data(): JsonResponse
    {
        return response()->json(
            ProductCategory::withCount('products')
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
        );
    }

    // POST /api/admin/product_category/add
    public function add(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:120|unique:product_categories,name',
            'name_en' => 'nullable|string|max:120',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $order = isset($data['sort_order']) && $data['sort_order'] !== ''
            ? (int) $data['sort_order']
            : ((int) (ProductCategory::max('sort_order') ?? 0) + 1);

        $cat = ProductCategory::create([
            'name' => $data['name'],
            'name_en' => $data['name_en'] ?? null,
            'sort_order' => $order,
        ]);

        return response()->json([
            'message' => 'Kategori produk ditambahkan.',
            'data' => $cat,
        ], 201);
    }

    // POST /api/admin/product_category/edit
    public function edit(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:product_categories,id'])['id'];
        $cat = ProductCategory::findOrFail($id);

        $data = $request->validate([
            'name' => 'required|string|max:120|unique:product_categories,name,' . $cat->id,
            'name_en' => 'nullable|string|max:120',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $cat->update([
            'name' => $data['name'],
            'name_en' => $data['name_en'] ?? null,
            'sort_order' => $data['sort_order'] ?? $cat->sort_order,
        ]);

        return response()->json([
            'message' => 'Kategori produk diperbarui.',
            'data' => $cat->fresh(),
        ]);
    }

    // POST /api/admin/product_category/delete
    public function delete(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:product_categories,id'])['id'];
        $cat = ProductCategory::findOrFail($id);

        if ($cat->products()->exists()) {
            return response()->json([
                'message' => 'Kategori masih digunakan oleh produk, tidak dapat dihapus.',
            ], 422);
        }

        $cat->delete();

        return response()->json([
            'message' => 'Kategori produk dihapus.',
        ]);
    }
}