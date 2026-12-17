<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HeroSlide;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class HeroSlideController extends Controller
{
    // GET /api/admin/hero atau /api/admin/hero/data
    public function data(): JsonResponse
    {
        $slides = HeroSlide::orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json($slides);
    }

    // POST /api/admin/hero/add
    public function add(Request $request): JsonResponse
    {
        $validated = $request->validate($this->rules(true));

        $imagePath = $request->file('image')->store('hero', 'public');

        $sortOrder = isset($validated['sort_order']) && $validated['sort_order'] !== ''
            ? (int) $validated['sort_order']
            : ((int) (HeroSlide::max('sort_order') ?? 0) + 1);

        $primaryLabelId = trim((string) ($validated['primary_btn_label_id'] ?? ''));
        $primaryLabelEn = trim((string) ($validated['primary_btn_label_en'] ?? ''));
        $primaryUrl = trim((string) ($validated['primary_btn_url'] ?? ''));

        $slide = HeroSlide::create([
            'image' => $imagePath,
            'title_id' => $validated['title_id'],
            'title_en' => $validated['title_en'] ?? null,
            'description_id' => $validated['description_id'] ?? null,
            'description_en' => $validated['description_en'] ?? null,
            // Tombol hijau (dinamis)
            'primary_btn_label_id' => $primaryLabelId !== '' ? $primaryLabelId : 'Jelajahi Produk',
            'primary_btn_label_en' => $primaryLabelEn !== '' ? $primaryLabelEn : null,
            'primary_btn_url' => $primaryUrl !== '' ? $primaryUrl : '/products',
            // Tombol putih (tetap / tidak berubah)
            'secondary_btn_label_id' => HeroSlide::FIXED_SECONDARY_LABEL_ID,
            'secondary_btn_label_en' => HeroSlide::FIXED_SECONDARY_LABEL_EN,
            'secondary_btn_url' => HeroSlide::FIXED_SECONDARY_URL,
            'sort_order' => $sortOrder,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : true,
        ]);

        return response()->json([
            'message' => 'Slide hero berhasil ditambahkan.',
            'data' => $slide,
        ], 201);
    }

    // POST /api/admin/hero/edit
    public function edit(Request $request): JsonResponse
    {
        $id = $request->validate([
            'id' => ['required', 'integer', 'exists:hero_slides,id'],
        ])['id'];

        $slide = HeroSlide::findOrFail($id);
        $validated = $request->validate($this->rules(false));

        if ($request->hasFile('image')) {
            if (! empty($slide->image) && Storage::disk('public')->exists($slide->image)) {
                Storage::disk('public')->delete($slide->image);
            }
            $slide->image = $request->file('image')->store('hero', 'public');
        }

        $primaryLabelId = trim((string) ($validated['primary_btn_label_id'] ?? ''));
        $primaryLabelEn = trim((string) ($validated['primary_btn_label_en'] ?? ''));
        $primaryUrl = trim((string) ($validated['primary_btn_url'] ?? ''));

        $slide->title_id = $validated['title_id'];
        $slide->title_en = $validated['title_en'] ?? null;
        $slide->description_id = $validated['description_id'] ?? null;
        $slide->description_en = $validated['description_en'] ?? null;
        // Tombol hijau (dinamis)
        $slide->primary_btn_label_id = $primaryLabelId !== '' ? $primaryLabelId : 'Jelajahi Produk';
        $slide->primary_btn_label_en = $primaryLabelEn !== '' ? $primaryLabelEn : null;
        $slide->primary_btn_url = $primaryUrl !== '' ? $primaryUrl : '/products';
        // Tombol putih (tetap dikunci)
        $slide->secondary_btn_label_id = HeroSlide::FIXED_SECONDARY_LABEL_ID;
        $slide->secondary_btn_label_en = HeroSlide::FIXED_SECONDARY_LABEL_EN;
        $slide->secondary_btn_url = HeroSlide::FIXED_SECONDARY_URL;
        $slide->sort_order = (int) ($validated['sort_order'] ?? $slide->sort_order);

        if ($request->has('is_active')) {
            $slide->is_active = $request->boolean('is_active');
        }

        $slide->save();

        return response()->json([
            'message' => 'Slide hero berhasil diperbarui.',
            'data' => $slide->fresh(),
        ]);
    }

    // POST /api/admin/hero/delete
    public function delete(Request $request): JsonResponse
    {
        $id = $request->validate([
            'id' => ['required', 'integer', 'exists:hero_slides,id'],
        ])['id'];

        $slide = HeroSlide::findOrFail($id);

        if (! empty($slide->image) && Storage::disk('public')->exists($slide->image)) {
            Storage::disk('public')->delete($slide->image);
        }

        $slide->delete();

        return response()->json([
            'message' => 'Slide hero berhasil dihapus.',
        ]);
    }

    private function rules(bool $imageRequired): array
    {
        return [
            'image' => [
                $imageRequired ? 'required' : 'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:10240',
            ],
            'title_id' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'description_id' => ['nullable', 'string', 'max:1000'],
            'description_en' => ['nullable', 'string', 'max:1000'],
            'primary_btn_label_id' => ['required', 'string', 'max:100'],
            'primary_btn_label_en' => ['nullable', 'string', 'max:100'],
            'primary_btn_url' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable'],
        ];
    }
}