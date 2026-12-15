<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CompanySocialMedia;
use Illuminate\Http\Request;

class CompanySocialMediaController extends Controller
{

    // Get all social media accounts.
    public function index()
    {
        $socialMedia = CompanySocialMedia::orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'message' => 'Social media retrieved successfully.',
            'data' => $socialMedia,
        ]);
    }

    // Create a new social media account.
     
    public function store(Request $request)
    {
        $validated = $request->validate([
            'platform' => 'required|string|max:50',
            'url' => 'required|url|max:1000',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $socialMedia = CompanySocialMedia::create($validated);

        return response()->json([
            'message' => 'Social media created successfully.',
            'data' => $socialMedia,
        ], 201);
    }

    // Update an existing social media account.
     
    public function update(Request $request, $id)
    {
        $socialMedia = CompanySocialMedia::find($id);

        if (!$socialMedia) {
            return response()->json([
                'message' => 'Social media not found.',
            ], 404);
        }

        $validated = $request->validate([
            'platform' => 'sometimes|required|string|max:50',
            'url' => 'sometimes|required|url|max:1000',
            'sort_order' => 'sometimes|nullable|integer|min:0',
        ]);

        $socialMedia->update($validated);

        return response()->json([
            'message' => 'Social media updated successfully.',
            'data' => $socialMedia->fresh(),
        ]);
    }

    // Delete a social media account.
    public function destroy($id)
    {
        $socialMedia = CompanySocialMedia::find($id);

        if (!$socialMedia) {
            return response()->json([
                'message' => 'Social media not found.',
            ], 404);
        }

        $socialMedia->delete();

        return response()->json([
            'message' => 'Social media deleted successfully.',
        ]);
    }
}
