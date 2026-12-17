<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\PageSection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;


class ClientController extends Controller
{
    //GET /api/admin/client
    public function data(): JsonResponse
    {
        $items= Client::orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json($items);
    }

    // GET /api/admin/client/section
    public function getSection(): JsonResponse
    {
        $section = PageSection::where('section_key', 'clients')->first();

        if (! $section) {
            $section = new PageSection();
            $section->section_key = 'clients';
            $section->title_id = 'Kepercayaan dari Para Pemimpin Industri';
            $section->title_en = 'Trusted by Industry Leaders';
            $section->description_id = 'Sebuah kehormatan bagi kami dapat bertumbuh dan mendampingi berbagai perusahaan terdepan di Indonesia.';
            $section->description_en = 'It is an honor for us to grow alongside and support leading enterprises across Indonesia.';
            $section->save();
        }

        return response()->json($section);
    }

    // POST /api/admin/client/update_section
    public function updateSection(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title_id' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'description_id' => ['nullable', 'string', 'max:2000'],
            'description_en' => ['nullable', 'string', 'max:2000'],
        ]);

        $section = PageSection::where('section_key', 'clients')->first() ?? new PageSection();
        $section->section_key = 'clients';
        $section->title_id = $data['title_id'];
        $section->title_en = $data['title_en'] ?? null;
        $section->description_id = $data['description_id'] ?? null;
        $section->description_en = $data['description_en'] ?? null;
        $section->save();

        return response()->json([
            'message' => 'Title & subtitle section client berhasil disimpan.',
            'data' => $section->fresh(),
        ]);
    }

    //POST /api/admin/client/add
    public function add(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'logo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,svg', 'max:5120'],
            'website_url' => ['nullable', 'url', 'max:255'],
            'show_on_compro' => ['nullable'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $logoPath = $request->file('logo')->store('client/logo', 'public');

        $sortOrder = isset($validated['sort_order']) && $validated['sort_order'] !== ''
            ? (int) $validated['sort_order']
            : ((int) (Client::max('sort_order') ?? 0) + 1);

        $client = Client::create([
            'name' => $validated['name'],
            'logo' => $logoPath,
            'website_url' => $validated['website_url'] ?? null,
            'show_on_compro' => $request->boolean('show_on_compro', true),
            'sort_order' => $sortOrder,
        ]);

        return response()->json([
            'message' => 'client berhasil di tambahkan',
            'data' => $client,
        ], 201);
    }

    //POST /api/admin/client/edit
    // public function edit(Request $request): JsonResponse
    // {
    //     $id = $request->validate([
    //         'id' => ['required', 'integer', 'exists:clients,id'],
    //     ])['id'];

    //     $client = Client::findOrFail($id);

    //     $validated = $request->validate([
    //         'name' => ['required', 'string', 'max:150'],
    //         'logo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,svg', 'max:5120'],
    //         'website_url' => ['nullable', 'url', 'max:255'],
    //         'show_on_compro' => ['nullable'],
    //         'sort_order' => ['nullable', 'integer', 'min:0'],
    //     ]);

    //     $logoPath = $request->file('logo')->store('clients/logos', 'public');

    //     $sortOrder = isset($validated['sort_order']) && $validated['sort_order'] !== ''
    //         ? (int) $validated['sort_order']
    //         : ((int) (Client::max('sort_order') ?? 0) + 1);

    //     $client = Client::create([
    //         'name' => $validated['name'],
    //         'logo' => $logoPath,
    //         'website_url' => $validated['website_url'] ?? null,
    //         'show_on_compro' => $request->boolean('show_on_compro', true),
    //         'sort_order' => $sortOrder,
    //     ]);

    //     return response()->json([
    //         'message' => 'Client berhasil ditambahkan',
    //         'data' => $client,
    //     ], 201);
    // }

    //POST /api/admin/client/edit
    public function edit(Request $request): JsonResponse
    {
        $id = $request->validate([
            'id' => ['required', 'integer', 'exists:clients,id'],
        ])['id'];

        $client = Client::findOrFail($id);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,svg', 'max:5120'],
            'website_url' => ['nullable', 'url', 'max:255'],
            'show_on_compro' => ['nullable'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        if ($request->hasFile('logo')) {
            if (! empty($client->logo) && Storage::disk('public')->exists($client->logo)) {
                Storage::disk('public')->delete($client->logo);
            }
            $client->logo = $request->file('logo')->store('clients/logos', 'public');
        }

        $client->name = $validated['name'];
        $client->website_url = $validated['website_url'] ?? null;
        $client->show_on_compro = $request->boolean('show_on_compro', true);
        $client->sort_order = (int) ($validated['sort_order'] ?? $client->sort_order);
        $client->save();

        return response()->json([
            'message' => 'Data client berhasil di perbarui.',
            'data' => $client->fresh(),
        ]);
    }

    // POST /api/admin/client/delete
    public function delete(Request $request): JsonResponse
    {
        $id = $request->validate([
            'id' => ['required', 'integer', 'exists:clients,id'],
        ])['id'];

        $client = Client::findOrFail($id);

        if (! empty($client->logo) && Storage::disk('public')->exists($client->logo)) {
            Storage::disk('public')->delete($client->logo);
        }

        $client->delete();

        return response()->json([
            'message' => 'Client berhasil dihapus.',
        ]);
    }
}