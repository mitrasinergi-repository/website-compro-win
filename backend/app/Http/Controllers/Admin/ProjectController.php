<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\ProjectCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProjectController extends Controller
{
    //GET /api/Admin/project
    public function index(): JsonResponse
    {
        $project = Project::with('category', 'images')
            ->withCount('images')
            ->orderBy('sort_order')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Project $p) => [
                'id' => $p->id,
                'category_id' => $p->category_id,
                'category_name' => $p->category?->name ?? 'Tanpa Kategori',
                'category_name_en' => $p->category?->name_en,
                'title' => $p->title,
                'title_en' => $p->title_en,
                'slug' => $p->slug,
                'client_name' => $p->client_name,
                'project_year' => $p->project_year,
                'summary' => $p->summary,
                'summary_en' => $p->summary_en,
                'description' => $p->description,
                'description_en' => $p->description_en,
                'cover_url' => $p->cover_url,
                'images_count' => (int) $p->images_count,
                'is_featured' => (bool) $p->is_featured,
                'show_on_compro' => (bool) $p->show_on_compro,
                'sort_order' => (int) $p->sort_order,
                'created_at' => $p->created_at?->format('d M Y'),
            ]);
        
        $categories = ProjectCategory::orderBy('sort_order')
            ->orderBy('id')
            ->get(['id', 'name', 'name_en', 'sort_order']);

        return response()->json([
            'projects' => $project,
            'categories' => $categories,
        ]);
    }

    //GET /api/admin/project/get_by_id
    public function get_by_id(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:projects,id'])['id'];
        $project = Project::with(['category', 'images'])->findOrFail($id);

        return response()->json([
            'project' => $project,
        ]);
    }

    // POST /api/admin/project/add
    public function add(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:project_categories,id'],
            'title' => ['required', 'string', 'max:200'],
            'title_en' => ['nullable', 'string', 'max:200'],
            'client_name' => ['nullable', 'string', 'max:150'],
            'project_year' => ['nullable', 'string', 'max:20'],
            'summary' => ['required', 'string'],
            'summary_en' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'description_en' => ['nullable', 'string'],
            'is_featured' => ['nullable'],
            'show_on_compro' => ['nullable'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $project = Project::create([
            'category_id' => $validated['category_id'],
            'title' => $validated['title'],
            'title_en' => $validated['title_en'] ?? null,
            'slug' => $this->generateUniqueSlug($validated['title']),
            'client_name' => $validated['client_name'] ?? null,
            'project_year' => $validated['project_year'] ?? null,
            'summary' => $validated['summary'],
            'summary_en' => $validated['summary_en'] ?? null,
            'description' => $validated['description'] ?? null,
            'description_en' => $validated['description_en'] ?? null,
            'is_featured' => $request->boolean('is_featured', false),
            'show_on_compro' => $request->boolean('show_on_compro', true),
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
        ]);

        return response()->json([
            'message' => 'Proyek berhasil ditambahkan.',
            'data' => $project->load('category'),
        ], 201);
    }

    // POST /api/admin/project/edit
    public function edit(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:projects,id'])['id'];
        $project = Project::findOrFail($id);

        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:project_categories,id'],
            'title' => ['required', 'string', 'max:200'],
            'title_en' => ['nullable', 'string', 'max:200'],
            'client_name' => ['nullable', 'string', 'max:150'],
            'project_year' => ['nullable', 'string', 'max:20'],
            'summary' => ['required', 'string'],
            'summary_en' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'description_en' => ['nullable', 'string'],
            'is_featured' => ['nullable'],
            'show_on_compro' => ['nullable'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        if ($project->title !== $validated['title']) {
            $project->slug = $this->generateUniqueSlug($validated['title'], $project->id);
        }

        $project->update([
            'category_id' => $validated['category_id'],
            'title' => $validated['title'],
            'title_en' => $validated['title_en'] ?? null,
            'slug' => $project->slug,
            'client_name' => $validated['client_name'] ?? null,
            'project_year' => $validated['project_year'] ?? null,
            'summary' => $validated['summary'],
            'summary_en' => $validated['summary_en'] ?? null,
            'description' => $validated['description'] ?? null,
            'description_en' => $validated['description_en'] ?? null,
            'is_featured' => $request->boolean('is_featured', false),
            'show_on_compro' => $request->boolean('show_on_compro', true),
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
        ]);

        return response()->json([
            'message' => 'Data proyek berhasil diperbarui.',
            'data' => $project->load('category'),
        ]);
    }

    // POST /api/admin/project/delete
    public function delete(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:projects,id'])['id'];
        $project = Project::with('images')->findOrFail($id);

        foreach ($project->images as $img) {
            if (! empty($img->image) && Storage::disk('public')->exists($img->image)) {
                Storage::disk('public')->delete($img->image);
            }
        }

        $project->delete();

        return response()->json([
            'message' => 'Proyek berhasil dihapus.',
        ]);
    }

    private function generateUniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'project';
        $slug = $base;
        $counter = 1;

        while (
            Project::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}