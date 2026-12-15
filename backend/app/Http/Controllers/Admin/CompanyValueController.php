<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CompanyValue;
use Illuminate\Http\Request;

class CompanyValueController extends Controller
{

    // Get all company values.     
    public function index()
    {
        $companyValues = CompanyValue::orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'message' => 'Company values retrieved successfully.',
            'data' => $companyValues,
        ]);
    }

    // Create a new company value.
    public function store(Request $request)
    {
        $validated = $request->validate([
            'icon' => 'nullable|string|max:100',
            'title_id' => 'required|string|max:255',
            'title_en' => 'required|string|max:255',
            'description_id' => 'nullable|string',
            'description_en' => 'nullable|string',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $companyValue = CompanyValue::create($validated);

        return response()->json([
            'message' => 'Company value created successfully.',
            'data' => $companyValue,
        ], 201);
    }

    // Update an existing company value.
    public function update(Request $request, $id)
    {
        $companyValue = CompanyValue::find($id);

        if (!$companyValue) {
            return response()->json([
                'message' => 'Company value not found.',
            ], 404);
        }

        $validated = $request->validate([
            'icon' => 'sometimes|nullable|string|max:100',
            'title_id' => 'sometimes|required|string|max:255',
            'title_en' => 'sometimes|required|string|max:255',
            'description_id' => 'sometimes|nullable|string',
            'description_en' => 'sometimes|nullable|string',
            'sort_order' => 'sometimes|nullable|integer|min:0',
        ]);

        $companyValue->update($validated);

        return response()->json([
            'message' => 'Company value updated successfully.',
            'data' => $companyValue->fresh(),
        ]);
    }

    // Delete a company value.
    public function destroy($id)
    {
        $companyValue = CompanyValue::find($id);

        if (!$companyValue) {
            return response()->json([
                'message' => 'Company value not found.',
            ], 404);
        }

        $companyValue->delete();

        return response()->json([
            'message' => 'Company value deleted successfully.',
        ]);
    }
}
