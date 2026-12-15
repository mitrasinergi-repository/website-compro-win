<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PageSection;
use App\Models\Product;
use App\Models\ProductCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;


class ProductController extends Controller
{
    // GET /api/admin/product/product_list/get_product (atau /data)
    public function data(): JsonResponse
    {
        $items = Product::with(['category:id,name,name_en'])
            ->orderBy('sort_order')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        return response()->json($items);
    }

    // GET /api/admin/product/product_list/categories
    public function categories(): JsonResponse
    {
        return response()->json(
            ProductCategory::orderBy('sort_order')
                ->orderBy('id')
                ->get(['id', 'name', 'name_en', 'sort_order'])
        );
    }

    // GET /api/admin/product/product_list/section
    public function getSection(): JsonResponse
    {
        $section = PageSection::forKey('products', [
            'title_id' => 'Menghubungkan Perangkat, Mengalirkan Inteligensi Operasional',
            'title_en' => 'Connecting Devices, Streaming Operational Intelligence',
            'description_id' => 'Kami menghadirkan rangkaian perangkat lunak dan teknologi terpadu dari mitra global pilihan untuk melengkapi serta mengoptimalkan kinerja infrastruktur digital Anda.',
            'description_en' => 'We deliver an integrated suite of software and technologies from selected global partners to complement and optimize your digital infrastructure performance.',
        ]);

        return response()->json($section);
    }

    // POST /api/admin/product/product_list/update_section
    public function updateSection(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title_id' => 'required|string|max:255',
            'title_en' => 'nullable|string|max:255',
            'description_id' => 'nullable|string|max:2000',
            'description_en' => 'nullable|string|max:2000',
        ]);

        $section = PageSection::forKey('products');
        $section->update($data);

        return response()->json([
            'message' => 'Teks halaman produk berhasil disimpan.',
            'data' => $section->fresh(),
        ]);
    }

    // POST /api/admin/product/product_list/add
    public function add(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => 'required|integer|exists:product_categories,id',
            'name' => 'required|string|max:200',
            'name_en' => 'nullable|string|max:200',
            'industry_tag' => 'nullable|string|max:120',
            'industry_tag_en' => 'nullable|string|max:120',
            'principal_name' => 'nullable|string|max:150',
            'summary' => 'required|string',
            'summary_en' => 'nullable|string',
            'description' => 'nullable|string',
            'description_en' => 'nullable|string',
            'features' => 'nullable',
            'features_en' => 'nullable',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'datasheet' => 'nullable|file|mimes:pdf|max:10240',
            'is_featured' => 'nullable',
            'show_on_compro' => 'nullable',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $imagePath = $request->hasFile('image')
            ? $request->file('image')->store('products/images', 'public')
            : null;

        $datasheetPath = $request->hasFile('datasheet')
            ? $request->file('datasheet')->store('products/datasheets', 'public')
            : null;

        $sortOrder = isset($validated['sort_order']) && $validated['sort_order'] !== ''
            ? (int) $validated['sort_order']
            : ((int) (Product::max('sort_order') ?? 0) + 1);

        $product = Product::create([
            'category_id' => $validated['category_id'],
            'name' => $validated['name'],
            'name_en' => $validated['name_en'] ?? null,
            'slug' => $this->generateUniqueSlug($validated['name']),
            'industry_tag' => $validated['industry_tag'] ?? null,
            'industry_tag_en' => $validated['industry_tag_en'] ?? null,
            'principal_name' => $validated['principal_name'] ?? null,
            'summary' => $validated['summary'],
            'summary_en' => $validated['summary_en'] ?? null,
            'description' => $validated['description'] ?? null,
            'description_en' => $validated['description_en'] ?? null,
            'features' => $this->parseFeatures($request->input('features')),
            'features_en' => $this->parseFeatures($request->input('features_en')),
            'image' => $imagePath,
            'datasheet' => $datasheetPath,
            'is_featured' => $request->boolean('is_featured', false),
            'show_on_compro' => $request->boolean('show_on_compro', true),
            'sort_order' => $sortOrder,
        ]);

        $product->load('category:id,name,name_en');

        return response()->json([
            'message' => 'Produk berhasil ditambahkan.',
            'data' => $product,
        ], 201);
    }

    // POST /api/admin/product/product_list/edit
    public function edit(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:products,id'])['id'];
        $product = Product::findOrFail($id);

        $validated = $request->validate([
            'category_id' => 'required|integer|exists:product_categories,id',
            'name' => 'required|string|max:200',
            'name_en' => 'nullable|string|max:200',
            'industry_tag' => 'nullable|string|max:120',
            'industry_tag_en' => 'nullable|string|max:120',
            'principal_name' => 'nullable|string|max:150',
            'summary' => 'required|string',
            'summary_en' => 'nullable|string',
            'description' => 'nullable|string',
            'description_en' => 'nullable|string',
            'features' => 'nullable',
            'features_en' => 'nullable',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'datasheet' => 'nullable|file|mimes:pdf|max:10240',
            'remove_datasheet' => 'nullable',
            'is_featured' => 'nullable',
            'show_on_compro' => 'nullable',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        if ($request->hasFile('image')) {
            if (! empty($product->image) && Storage::disk('public')->exists($product->image)) {
                Storage::disk('public')->delete($product->image);
            }
            $product->image = $request->file('image')->store('products/images', 'public');
        }

        if ($request->boolean('remove_datasheet') && ! empty($product->datasheet)) {
            if (Storage::disk('public')->exists($product->datasheet)) {
                Storage::disk('public')->delete($product->datasheet);
            }
            $product->datasheet = null;
        }

        if ($request->hasFile('datasheet')) {
            if (! empty($product->datasheet) && Storage::disk('public')->exists($product->datasheet)) {
                Storage::disk('public')->delete($product->datasheet);
            }
            $product->datasheet = $request->file('datasheet')->store('products/datasheets', 'public');
        }

        if ($product->name !== $validated['name']) {
            $product->slug = $this->generateUniqueSlug($validated['name'], $product->id);
        }

        $product->category_id = $validated['category_id'];
        $product->name = $validated['name'];
        $product->name_en = $validated['name_en'] ?? null;
        $product->industry_tag = $validated['industry_tag'] ?? null;
        $product->industry_tag_en = $validated['industry_tag_en'] ?? null;
        $product->principal_name = $validated['principal_name'] ?? null;
        $product->summary = $validated['summary'];
        $product->summary_en = $validated['summary_en'] ?? null;
        $product->description = $validated['description'] ?? null;
        $product->description_en = $validated['description_en'] ?? null;
        $product->features = $this->parseFeatures($request->input('features'));
        $product->features_en = $this->parseFeatures($request->input('features_en'));
        $product->is_featured = $request->boolean('is_featured', false);
        $product->show_on_compro = $request->boolean('show_on_compro', true);
        $product->sort_order = (int) ($validated['sort_order'] ?? $product->sort_order);
        $product->save();

        return response()->json([
            'message' => 'Produk berhasil diperbarui.',
            'data' => $product->fresh(['category:id,name,name_en']),
        ]);
    }

    // POST /api/admin/product/product_list/delete
    public function delete(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:products,id'])['id'];
        $product = Product::findOrFail($id);

        if (! empty($product->image) && Storage::disk('public')->exists($product->image)) {
            Storage::disk('public')->delete($product->image);
        }

        if (! empty($product->datasheet) && Storage::disk('public')->exists($product->datasheet)) {
            Storage::disk('public')->delete($product->datasheet);
        }

        $product->delete();

        return response()->json([
            'message' => 'Produk berhasil dihapus.',
        ]);
    }

    private function parseFeatures(mixed $raw): array
    {
        if (is_string($raw)) {
            $decoded = json_decode($raw, true);
            $raw = is_array($decoded) ? $decoded : preg_split('/\r\n|\r|\n/', $raw);
        }

        if (! is_array($raw)) {
            return [];
        }

        return array_values(array_filter(
            array_map(fn ($item) => trim((string) $item), $raw),
            fn ($item) => $item !== ''
        ));
    }

    private function generateUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'product';
        $slug = $base;
        $counter = 1;

        while (
            Product::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}