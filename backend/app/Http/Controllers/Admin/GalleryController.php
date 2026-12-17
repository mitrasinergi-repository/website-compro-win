<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Gallery;
use App\Models\GalleryCategory;
use App\Models\GalleryPlacement;
use App\Models\PageSection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Database\QueryException;

class GalleryController extends Controller
{
    // GET /api/gallery/gallery_upload/get_gallery
    public function data(): JsonResponse
    {
        $items = Gallery::with(['category:id,name,name_en', 'placement:id,name'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json($items);
    }

    // GET /api/gallery/gallery_upload/categories
    public function categories(): JsonResponse
    {
        return response()->json(
            GalleryCategory::orderBy('sort_order')
                ->orderBy('id')
                ->get(['id', 'name', 'name_en', 'sort_order'])
        );
    }

    // GET /api/gallery/gallery_upload/placements
    public function placements(): JsonResponse
    {
        return response()->json(
            GalleryPlacement::orderBy('sort_order')
                ->orderBy('id')
                ->get(['id', 'name', 'sort_order'])
        );
    }

    // POST /api/gallery/gallery_upload/add
    public function add(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title_id' => 'nullable|string|max:150',
            'title_en' => 'nullable|string|max:150',
            'description_id' => 'nullable|string|max:5000',
            'description_en' => 'nullable|string|max:5000',
            'category_id' => 'nullable|integer|exists:gallery_categories,id',
            'placement_id' => 'nullable|integer|exists:gallery_placements,id',
            'image' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $data['image'] = $request->file('image')->store('gallery', 'public');
        if (! isset($data['sort_order']) || $data['sort_order'] === '') {
            $data['sort_order'] = (int) (Gallery::max('sort_order') ?? 0) + 1;
        }

        $gallery = Gallery::create($data);
        $gallery->load(['category:id,name,name_en', 'placement:id,name']);

        return response()->json([
            'message' => 'Gambar galeri berhasil ditambahkan.',
            'data' => $gallery,
        ], 201);
    }

    // POST /api/gallery/gallery_upload/edit
    public function edit(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:gallery,id'])['id'];
        $gallery = Gallery::findOrFail($id);

        $data = $request->validate([
            'title_id' => 'nullable|string|max:150',
            'title_en' => 'nullable|string|max:150',
            'description_id' => 'nullable|string|max:5000',
            'description_en' => 'nullable|string|max:5000',
            'category_id' => 'nullable|integer|exists:gallery_categories,id',
            'placement_id' => 'nullable|integer|exists:gallery_placements,id',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        if ($request->hasFile('image')) {
            if (! empty($gallery->image) && Storage::disk('public')->exists($gallery->image)) {
                Storage::disk('public')->delete($gallery->image);
            }
            $data['image'] = $request->file('image')->store('gallery', 'public');
        } else {
            unset($data['image']);
        }

        $gallery->update($data);

        return response()->json([
            'message' => 'Gambar galeri berhasil diperbarui.',
            'data' => $gallery->fresh(['category:id,name,name_en', 'placement:id,name']),
        ]);
    }

    // POST /api/gallery/gallery_upload/delete
   
    public function delete(Request $request): JsonResponse
    {
        $id = $request->validate([
            'id' => 'required|integer|exists:gallery,id',
        ])['id'];

        $gallery = Gallery::findOrFail($id);

        $imagePath = $gallery->image;

        try {
            $gallery->delete();
        } catch (QueryException $e) {

            // MySQL error 1451: record masih digunakan oleh tabel lain
            if (($e->errorInfo[1] ?? null) === 1451) {
                return response()->json([
                    'message' => 'Gambar tidak dapat dihapus karena masih digunakan oleh modul lain.',
                ], 409);
            }

            throw $e;
        }

        if (
            !empty($imagePath) &&
            Storage::disk('public')->exists($imagePath)
        ) {
            Storage::disk('public')->delete($imagePath);
        }

        return response()->json([
            'message' => 'Gambar galeri berhasil dihapus.',
        ]);
    }


    // GET /api/gallery/gallery_upload/section
    public function getSection(): JsonResponse
    {
        $section = PageSection::forKey('gallery', [
            'title_id' => 'Momen dalam Perjalanan Kami',
            'title_en' => 'Moments in Our Journey',
            'description_id' => 'Dokumentasi berbagai aktivitas, proyek, dan pencapaian penting dalam perjalanan PT. Wavetek.',
            'description_en' => 'Documentation of various activities, projects, and important milestones in the journey of PT. Wavetek.',
        ]);

        return response()->json($section);
    }

    // POST /api/gallery/gallery_upload/update_section
    public function updateSection(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title_id' => 'required|string|max:255',
            'title_en' => 'nullable|string|max:255',
            'description_id' => 'nullable|string|max:2000',
            'description_en' => 'nullable|string|max:2000',
        ]);

        $section = PageSection::forKey('gallery');
        $section->update($data);

        return response()->json([
            'message' => 'Teks halaman galeri berhasil disimpan.',
            'data' => $section->fresh(),
        ]);
    }
}