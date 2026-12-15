<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProjectImage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProjectImageController extends Controller
{
    // GET /api/admin/project_image?project_id=1
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'project_id' => ['required', 'integer', 'exists:projects,id'],
        ]);

        $images = ProjectImage::where('project_id', $validated['project_id'])
            ->orderByDesc('is_primary')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'images' => $images,
        ]);
    }

    // POST /api/admin/project_image/add
    public function add(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'project_id' => ['required', 'integer', 'exists:projects,id'],
            'caption'    => ['nullable', 'string', 'max:255'],
        ]);

        // Ambil dari 'images' (sesuai fd.append('images[]', file) di AdminProjects.jsx)
        $rawFiles = $request->file('images')
            ?? $request->file('image')
            ?? $request->file('photos');

        $files = is_array($rawFiles)
            ? $rawFiles
            : ($rawFiles ? [$rawFiles] : []);

        if (empty($files)) {
            return response()->json([
                'message' => 'File gambar tidak diterima server. Pastikan format JPG/PNG/WEBP dan ukuran file tidak melebihi batas upload PHP.',
            ], 422);
        }

        $request->validate([
            'images'   => ['nullable', 'array'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
        ]);

        $projectId = (int) $validated['project_id'];
        $hasPrimary = ProjectImage::where('project_id', $projectId)
            ->where('is_primary', true)
            ->exists();

        $nextOrder = (int) (ProjectImage::where('project_id', $projectId)->max('sort_order') ?? 0);
        $created = [];

        foreach ($files as $index => $file) {
            if (! $file || ! $file->isValid()) {
                continue;
            }

            $path = $file->store('projects/images', 'public');
            $nextOrder++;

            $created[] = ProjectImage::create([
                'project_id' => $projectId,
                'image'      => $path,
                'caption'    => $validated['caption'] ?? null,
                'is_primary' => ! $hasPrimary && $index === 0,
                'sort_order' => $nextOrder,
            ]);
        }

        return response()->json([
            'message' => 'Foto proyek berhasil diunggah.',
            'images'  => $created,
        ], 201);
    }

    // POST /api/admin/project_image/set_primary
    public function set_primary(Request $request): JsonResponse
    {
        $id = $request->validate([
            'id' => ['required', 'integer', 'exists:project_images,id'],
        ])['id'];

        $image = ProjectImage::findOrFail($id);

        ProjectImage::where('project_id', $image->project_id)
            ->update(['is_primary' => false]);

        $image->update(['is_primary' => true]);

        return response()->json([
            'message' => 'Cover utama proyek berhasil diperbarui.',
            'data'    => $image->fresh(),
        ]);
    }

    // POST /api/admin/project_image/update
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'id'         => ['required', 'integer', 'exists:project_images,id'],
            'caption'    => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $image = ProjectImage::findOrFail($validated['id']);
        $image->update([
            'caption'    => $validated['caption'] ?? $image->caption,
            'sort_order' => $validated['sort_order'] ?? $image->sort_order,
        ]);

        return response()->json([
            'message' => 'Detail foto berhasil diperbarui.',
            'data'    => $image->fresh(),
        ]);
    }

    // POST /api/admin/project_image/delete
    public function delete(Request $request): JsonResponse
    {
        $id = $request->validate([
            'id' => ['required', 'integer', 'exists:project_images,id'],
        ])['id'];

        $image = ProjectImage::findOrFail($id);
        $projectId = $image->project_id;
        $wasPrimary = (bool) $image->is_primary;

        if (! empty($image->image) && Storage::disk('public')->exists($image->image)) {
            Storage::disk('public')->delete($image->image);
        }

        $image->delete();

        // Jika cover utama dihapus, jadikan foto berikutnya sebagai cover utama
        if ($wasPrimary) {
            $nextImage = ProjectImage::where('project_id', $projectId)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->first();

            if ($nextImage) {
                $nextImage->update(['is_primary' => true]);
            }
        }

        return response()->json([
            'message' => 'Foto proyek berhasil dihapus.',
        ]);
    }
}