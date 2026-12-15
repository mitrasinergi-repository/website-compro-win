<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Service;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    // Get all services
    public function index()
    {
        $services = Service::with('gallery')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Services retrieved successfully',
            'data' => $services,
        ]);
    }

    // Create a new service
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title_id' => 'required|string|max:255',
            'title_en' => 'required|string|max:255',
            'detail_id' => 'required|string',
            'detail_en' => 'required|string',
            'icon' => 'nullable|string|max:100',
            'sort_order' => 'nullable|integer|min:0',
            'gallery_id' => 'nullable|integer|exists:gallery,id',

        ]);

        $service = Service::create($validated);

        $service->load('gallery');


        return response()->json([
            'success' => true,
            'message' => 'Service created successfully',
            'data' => $service,
        ], 201);
    }

    // Update an existing service
    public function update(Request $request, $id)
    {
        $service = Service::find($id);

        if (!$service) {
            return response()->json([
                'success' => false,
                'message' => 'Service not found',
            ], 404);
        }

        $validated = $request->validate([
            'title_id' => 'sometimes|required|string|max:255',
            'title_en' => 'sometimes|required|string|max:255',
            'detail_id' => 'sometimes|required|string',
            'detail_en' => 'sometimes|required|string',
            'icon' => 'sometimes|nullable|string|max:100',
            'sort_order' => 'sometimes|nullable|integer|min:0',
            'gallery_id' => 'sometimes|nullable|integer|exists:gallery,id',
        ]);

        $service->update($validated);

            $service->load('gallery');

        return response()->json([
            'success' => true,
            'message' => 'Service updated successfully',
            'data' => $service,
        ]);
    }

    // Delete a service
    public function destroy($id)
    {
        $service = Service::find($id);

        if (!$service) {
            return response()->json([
                'success' => false,
                'message' => 'Service not found',
            ], 404);
        }

        $service->delete();

        return response()->json([
            'success' => true,
            'message' => 'Service deleted successfully',
        ]);
    }
}
