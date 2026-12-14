<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Solution;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SolutionController extends Controller
{
    // Get all solutions
    public function index()
    {
        $solutions = Solution::orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Solutions retrieved successfully',
            'data' => $solutions,
        ]);
    }

    // Create a new solution
    public function store(Request $request)
    {
        $validated = $request->validate([
            'icon' => 'nullable|string|max:100',
            'cover_image' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120',
            'title_id' => 'required|string|max:255',
            'title_en' => 'required|string|max:255',
            'short_description_id' => 'nullable|string',
            'short_description_en' => 'nullable|string',
            'full_description_id' => 'required|string',
            'full_description_en' => 'required|string',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $coverImagePath = $request->file('cover_image')
            ->store('solutions', 'public');

        $validated['cover_image'] = $coverImagePath;

        $solution = Solution::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Solution created successfully',
            'data' => $solution,
        ], 201);
    }

    // Update a solution
    public function update(Request $request, $id)
    {
        $solution = Solution::find($id);

        if (!$solution) {
            return response()->json([
                'success' => false,
                'message' => 'Solution not found',
            ], 404);
        }

        $validated = $request->validate([
            'icon' => 'sometimes|nullable|string|max:100',
            'cover_image' => 'sometimes|image|mimes:jpg,jpeg,png,webp|max:5120',
            'title_id' => 'sometimes|required|string|max:255',
            'title_en' => 'sometimes|required|string|max:255',
            'short_description_id' => 'sometimes|nullable|string',
            'short_description_en' => 'sometimes|nullable|string',
            'full_description_id' => 'sometimes|required|string',
            'full_description_en' => 'sometimes|required|string',
            'sort_order' => 'sometimes|nullable|integer|min:0',
        ]);

        // Replace cover image if a new image is uploaded
        if ($request->hasFile('cover_image')) {
            $oldCoverImage = $solution->cover_image;

            $newCoverImage = $request->file('cover_image')
                ->store('solutions', 'public');

            $validated['cover_image'] = $newCoverImage;

            $solution->update($validated);

            // Delete old image after successful update
            if ($oldCoverImage) {
                Storage::disk('public')->delete($oldCoverImage);
            }
        } else {
            $solution->update($validated);
        }

        return response()->json([
            'success' => true,
            'message' => 'Solution updated successfully',
            'data' => $solution->fresh(),
        ]);
    }

    // Delete a solution
    public function destroy($id)
    {
        $solution = Solution::find($id);

        if (!$solution) {
            return response()->json([
                'success' => false,
                'message' => 'Solution not found',
            ], 404);
        }

        $coverImage = $solution->cover_image;

        $solution->delete();

        // Delete cover image from storage
        if ($coverImage) {
            Storage::disk('public')->delete($coverImage);
        }

        return response()->json([
            'success' => true,
            'message' => 'Solution deleted successfully',
        ]);
    }
}
