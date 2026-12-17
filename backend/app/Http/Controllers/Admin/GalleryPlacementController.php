<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\GalleryPlacement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GalleryPlacementController extends Controller
{
    public function data(): JsonResponse
    {
        return response()->json(
            GalleryPlacement::orderBy('sort_order')->orderBy('id')->get()
        );
    }

    public function add(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:100|unique:gallery_placements,name',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $order = isset($data['sort_order']) && $data['sort_order'] !== ''
            ? (int) $data['sort_order']
            : ((int) (GalleryPlacement::max('sort_order') ?? 0) + 1);

        $item = GalleryPlacement::create([
            'name' => $data['name'],
            'sort_order' => $order,
        ]);

        return response()->json([
            'message' => 'Penempatan galeri ditambahkan.',
            'data' => $item,
        ], 201);
    }

    public function edit(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:gallery_placements,id'])['id'];
        $item = GalleryPlacement::findOrFail($id);

        $data = $request->validate([
            'name' => 'required|string|max:100|unique:gallery_placements,name,' . $item->id,
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $item->update([
            'name' => $data['name'],
            'sort_order' => $data['sort_order'] ?? $item->sort_order,
        ]);

        return response()->json([
            'message' => 'Penempatan galeri diperbarui.',
            'data' => $item->fresh(),
        ]);
    }

    public function delete(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:gallery_placements,id'])['id'];
        $item = GalleryPlacement::findOrFail($id);

        if ($item->galleries()->exists()) {
            return response()->json([
                'message' => 'Penempatan masih digunakan oleh foto galeri, tidak dapat dihapus.',
            ], 422);
        }

        $item->delete();

        return response()->json([
            'message' => 'Penempatan galeri dihapus.',
        ]);
    }
}