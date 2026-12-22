<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HeroSlide;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class HeroSlideController extends Controller
{
    public function index()
    {
        $slides = HeroSlide::orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Hero slides retrieved successfully',
            'data' => $slides,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'image' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120',
            'title_id' => 'required|string|max:255',
            'title_en' => 'required|string|max:255',
            'subtitle_id' => 'nullable|string',
            'subtitle_en' => 'nullable|string',
            'primary_button_text_id' => 'nullable|string|max:100',
            'primary_button_text_en' => 'nullable|string|max:100',
            'primary_button_url' => 'nullable|string|max:255',
            'secondary_button_text_id' => 'nullable|string|max:100',
            'secondary_button_text_en' => 'nullable|string|max:100',
            'secondary_button_url' => 'nullable|string|max:255',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'nullable|boolean',
        ]);

        $imagePath = $request->file('image')->store('hero-slides', 'public');
        $validated['image'] = $imagePath;
        $validated['is_active'] = $request->has('is_active')
            ? filter_var($request->input('is_active'), FILTER_VALIDATE_BOOLEAN)
            : true;

        $slide = HeroSlide::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Hero slide created successfully',
            'data' => $slide,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $slide = HeroSlide::find($id);

        if (! $slide) {
            return response()->json([
                'success' => false,
                'message' => 'Hero slide not found',
            ], 404);
        }

        $validated = $request->validate([
            'image' => 'sometimes|image|mimes:jpg,jpeg,png,webp|max:5120',
            'title_id' => 'sometimes|required|string|max:255',
            'title_en' => 'sometimes|required|string|max:255',
            'subtitle_id' => 'sometimes|nullable|string',
            'subtitle_en' => 'sometimes|nullable|string',
            'primary_button_text_id' => 'sometimes|nullable|string|max:100',
            'primary_button_text_en' => 'sometimes|nullable|string|max:100',
            'primary_button_url' => 'sometimes|nullable|string|max:255',
            'secondary_button_text_id' => 'sometimes|nullable|string|max:100',
            'secondary_button_text_en' => 'sometimes|nullable|string|max:100',
            'secondary_button_url' => 'sometimes|nullable|string|max:255',
            'sort_order' => 'sometimes|nullable|integer|min:0',
            'is_active' => 'sometimes|nullable|boolean',
        ]);

        if ($request->has('is_active')) {
            $validated['is_active'] = filter_var(
                $request->input('is_active'),
                FILTER_VALIDATE_BOOLEAN
            );
        }

        if ($request->hasFile('image')) {
            $oldImage = $slide->image;
            $newImage = $request->file('image')->store('hero-slides', 'public');
            $validated['image'] = $newImage;

            $slide->update($validated);

            if ($oldImage && ! str_starts_with($oldImage, 'http')) {
                Storage::disk('public')->delete($oldImage);
            }
        } else {
            $slide->update($validated);
        }

        return response()->json([
            'success' => true,
            'message' => 'Hero slide updated successfully',
            'data' => $slide->fresh(),
        ]);
    }

    public function destroy($id)
    {
        $slide = HeroSlide::find($id);

        if (! $slide) {
            return response()->json([
                'success' => false,
                'message' => 'Hero slide not found',
            ], 404);
        }

        $oldImage = $slide->image;
        $slide->delete();

        if ($oldImage && ! str_starts_with($oldImage, 'http')) {
            Storage::disk('public')->delete($oldImage);
        }

        return response()->json([
            'success' => true,
            'message' => 'Hero slide deleted successfully',
        ]);
    }
}
