<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\ProjectImage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProjectImageController extends Controller
{
    //GET /api/admin/project_image?project_id=1
    public function index(Request $request): JsonResponse
    {
        $projectId = $request->validate([
            'project_id' => 'required|integer|exists:project,id', 
        ])['project_id'];

        $project = Project::findOrFail($projectId);
        $images = ProjectImage::where('project_id', $projectId)
            ->orderByDesc('is_primary')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'project' => [
                'id' => $project->id,
                'title' => $project->title,
            ],
            'image' => $images,
        ]);
    }

    //POST /api/admin/project_image/add
    public function add(Request $request): JsonResponse
    {
        $validate = $request->validate([
            'project_id' => ['required', 'integer', 'exists:project,id'],
            'caption' => ['nullable', 'string', 'max:200'],
            'images' => ['required', 'array', 'min:1'],
            'images.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5200'],
        ]);

        $projectId = (int) $validate['project_id'];
        $hasPrimary = ProjectImage::where('project_id', $projectId)
            ->where('is_primary', true)
            ->exists();

        $nextOrder = (int) (ProjectImage::where('project_id', $projectId)->max('sort_order') ?? 0) + 1;
        $created = [];

        foreach ($request->file('image') as $idx => $file) {
            $path = $file->store('project', 'public');
            $isPrimary = ! $hasPrimary && $idx === 0;

            $created[] = ProjecImage::create([
                'project_id' =>$projectId,
                'image' => $path,
                'caption' => $validate['caption'] ?? null,
                'is_primary' => $hasPrimary,
                'sort_order' => $sortOrder + $idx,
            ]);
        }

        return response()->json([
            'message' => count($created) . 'foto berhasil di unggah.',
            'data' => $created,
        ], 201);
    }

    //POST /api/admin/project_image/set_primary
    public function set_primary(Request $request): JsonResponse
    {
        $id = $request->validate([
            'id' => 'required|integer|exists:project_images,id',
        ])['id'];

        $image = ProjectImage::findOrFail($id);

        ProjectImage::where('project_id', $image->project_id)
            ->update(['is_primary' => false]);

        $image->update(['is_primary' => true]);

        return response()->json([
            'message' => 'Gambar utama (cover) berhasil diperbarui.',
        ]);
    }

    //POST /api/admin/project_image/update
    public function update(Request $request): JsonResponse
    {
        $validate = $request->validate([
            'id' => ['required', 'integer', 'exists:project_image,id'],
            'caption' => ['nullable', 'string', 'max:200'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $image = ProjectImage::findOrFail($validate['id']);
        $image->update([
            'caption' => $validate['caption'] ?? null,
            'sort_order' => (int) ($validate['sort_order'] ?? $image->sort_order),
        ]);

        return response()->json([
            'message' => 'Detail foto berhasil diperbaui.',
            'data' => $image,
        ]);
    }

    //POST /api/admin/project_image/delete
    public function delete(Request $request): JsonResponse
    {
        $id = $request->validate([
            'id' => 'required|integer|exists:project_image,id',
        ])['id'];

        $image = ProjectImage::findOrFail($id);
        $projectId = $image->project_id;
        $wasPrimary = (bool) $image->is_primary;

        if (! empty($image->image) && Storage::disk('public')->exists($image->image)) {
            Storage::disk('public')->delete($image->image);
        }

        $image->delete();

        if ($wasPrimary) {
            $nextImage = Project::where('project_id', $projectId)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->first();
            if ($nextImage) {
                $nextImage->update(['is_primary' => true]);
            }
        }

        return response()->json([
            'message' => 'Foto proyek berhasil di hapus'
        ]);
    }
}