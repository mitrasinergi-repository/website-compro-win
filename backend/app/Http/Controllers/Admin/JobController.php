<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\JobVacancy;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JobController extends Controller
{
    public function index(): JsonResponse
    {
        JobVacancy::where('is_active', true)
            ->whereNotNull('expires_at')
            ->whereDate('expires_at', '<', today())
            ->update(['is_active' => false]);


        $jobs = JobVacancy::orderByDesc('created_at')->get();

        return response()->json([
            'data' => $jobs,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePayload($request);

        $job = JobVacancy::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Lowongan berhasil ditambahkan.',
            'data' => $job,
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $job = JobVacancy::findOrFail($id);

        return response()->json([
            'data' => $job,
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $job = JobVacancy::findOrFail($id);

        $validated = $this->validatePayload($request);

        $job->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Lowongan berhasil diperbarui.',
            'data' => $job,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $job = JobVacancy::findOrfail($id);
        $job->delete();

        return response()->json([
            'success' => true,
            'message' => 'Lowongan berhasil dihapus.',
        ]);
    }

    private function validatePayLoad(Request $request): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'departments' => ['nullable', 'string', 'max:255'],
            'departments_en' => ['nullable', 'string', 'max:255'],
            'employment_type' => ['required', 'string', 'max:100'],
            'employment_type_en' => ['nullable', 'string', 'max:100'],
            'location' => ['required', 'string', 'max:255'],
            'location_en' => ['nullable', 'string', 'max:255'],
            'specifications' => ['required', 'array'],
            'specifications.*' => ['string'],
            'specifications_en' => ['nullable', 'array'],
            'specifications_en.*' => ['string'],
            'expires_at' => ['nullable', 'date'],
            'is_active' => ['boolean'],
        ]);

        $validated['specifications']= $this->cleanLines($validated['specifications'] ?? []);
        $validated['specifications_en']= ! empty($validated['specifications_en'])
            ? $this->cleanLines($validated['specifications_en'])
            : null;
        return $validated; 
    }
    // izinkan input berupa teks perbaris atau array langsung
        // $specs = $validated['specifications'];
    private function cleanLines(array|string $items): array
    {
        if (is_string($items)) {
            $items = preg_split('/\r\n|\r|\n/', $items);
        }

        return array_values(array_filter(array_map('trim', (array) $items), fn ($line) => $line !== ''));
    }


}