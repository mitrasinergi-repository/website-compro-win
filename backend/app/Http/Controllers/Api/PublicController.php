<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use App\Models\CompanyProfile;
use App\Models\CompanyValue;
use App\Models\CompanySocialMedia;
use App\Models\Service;
use App\Models\Solution;
use App\Models\ContactMessage;
use App\Models\JobVacancy;
use App\Models\Gallery;
use App\Models\GalleryCategory;
use App\Models\GalleryPlacement;
use App\Models\Project;
use App\Models\ProjectCategory;
use App\Models\PageSection;


class PublicController extends Controller
{
    public function health(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Wavetek Public API is ready.',
        ]);
    }

    

    public function services(): JsonResponse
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


    // public function projects(): JsonResponse
    // {
    //     return response()->json(['data' => []]);
    // }

    public function clients(): JsonResponse
    {
        return response()->json(['data' => []]);
    }

    public function team(): JsonResponse
    {
        return response()->json(['data' => []]);
    }

    public function posts(): JsonResponse
    {
        return response()->json(['data' => []]);
    }

    public function settings(): JsonResponse
    {
        return response()->json([
            'data' => [
                'company_name' => 'PT Wavetek',
                'tagline' => 'Solusi Teknologi & Rekayasa Terpercaya',
            ],
        ]);
    }

    // public function contact(Request $request): JsonResponse
    // {
    //     $validated = $request->validate([
    //         'name' => ['required', 'string', 'max:255'],
    //         'email' => ['required', 'email', 'max:255'],
    //         'subject' => ['nullable', 'string', 'max:255'],
    //         'message' => ['required', 'string'],
    //     ]);

    //     return response()->json([
    //         'success' => true,
    //         'message' => 'Pesan berhasil diterima.',
    //         'data' => $validated,
    //     ], 201);
    // }
    // POST /api/public/contact
    public function contact(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150'],
            'subject' => ['required', 'string', 'max:200'],
            'message' => ['required', 'string', 'max:5000'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.required' => 'Alamat email wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'subject.required' => 'Subjek pesan wajib diisi.',
            'message.required' => 'Isi pesan wajib diisi.',
        ]);

        $contact = ContactMessage::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'subject' => $validated['subject'],
            'message' => $validated['message'],
            'is_read' => false,
            'ip_address' => $request->ip(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Pesan Anda berhasil terkirim. Tim kami akan segera menghubungi Anda.',
            'data' => $contact,
        ], 201);
    }

    public function trackVisit(Request $request): JsonResponse
    {
        if (! Schema::hasTable('visitor_logs')) {
            return response()->json(['tracked' => false]);
        }

        $ua = (string) $request->userAgent();

        //Deteksi Perangkat
        $device = 'Desktop';
        if (preg_match('/tablet|ipad/i', $ua)) {
            $device = 'Tablet';        
        } elseif (preg_match('/mobile|android|iphone/i', $ua)) {
            $device = 'Smartphone';
        }

        // Deteksi OS
        $os = 'Unknown';
        if (preg_match('/windows/i', $ua)) $os = 'Windows';
        elseif (preg_match('/android/i', $ua)) $os = 'Android';
        elseif (preg_match('/iphone|ipad|ipod/i', $ua)) $os = 'iOS';
        elseif (preg_match('/macintosh|mac os x/i', $ua)) $os = 'macOS';
        elseif (preg_match('/linux/i', $ua)) $os = 'Linux';

        // Deteksi Browser
        $browser = 'Unknown';
        if (preg_match('/edg/i', $ua)) $browser = 'Edge';
        elseif (preg_match('/firefox|fxios/i', $ua)) $browser = 'Firefox';
        elseif (preg_match('/chrome|crios/i', $ua)) $browser = 'Chrome';
        elseif (preg_match('/safari/i', $ua)) $browser = 'Safari';

        DB::table('visitor_logs')->insert([
            'ip_address' => $request->ip(),
            'device' => $device,
            'os' => $os,
            'browser' => $browser,
            'user_agent' => $ua,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        return response()->json(['tracked' => true], 201);
    }

    public function jobs(): JsonResponse
    {
        if (! Schema::hasTable('job_vacancies')) {
            return response()->json(['data' => []]);
        }

        $jobs = JobVacancy::activePublic()
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['data' => $jobs]);
    }

    public function companyProfile(): JsonResponse
    {
    $companyProfile = CompanyProfile::first();

    return response()->json([
        'data' => $companyProfile]);
    }

    public function companyValues(): JsonResponse
    {
    $companyValues = CompanyValue::orderBy('sort_order')
        ->orderBy('id')
        ->get();

    return response()->json([
        'data' => $companyValues]);
    }
    public function companySocialMedia(): JsonResponse
    {
    $socialMedia = CompanySocialMedia::orderBy('sort_order')
        ->orderBy('id')
        ->get();

    return response()->json([
        'data' => $socialMedia]);
    }

    public function solutions(): JsonResponse
    {
    $solutions = Solution::orderBy('sort_order')
        ->orderBy('id')
        ->get();

    return response()->json([
        'success' => true,
        'message' => 'Solutions retrieved successfully',
        'data' => $solutions]);
    }


    public function projects(): JsonResponse
    {
        if (! Schema::hasTable('projects')) {
            return response()->json(['data' => [], 'categories' => []]);
        }

        $projects = Project::visiblePublic()->get;
        $categories = Schema::hasTable('Project_categories')
            ? ProjectCategory::orderBy('sort_order')->orderBy('id')->get(['id', 'name', 'name_en'])
            : [];

        return response()->json([
            'data' => $projects,
            'categories' => $categories,
        ]);
    }

    public function projectDetail(string $slug): JsonResponse
    {
        if (! Schema::hasTable('projects')) {
            return response()->json(['message' => 'Not found'], 404);
        }

        $project = Project::visiblePublic()
            ->where('slug', $slug)
            ->firstOrFail();

        return response()->json([
            'data' => $project,
        ]);
    }

    public function gallery(Request $request): JsonResponse
    {
        if (! Schema::hasTable('gallery')) {
            return response()->json([]);
        }

        $lang = $request->input('lang', 'id') === 'en' ? 'en' : 'id';

        $query = Gallery::with(['category:id,name,name_en', 'placement:id,name'])
            ->orderBy('sort_order')
            ->orderBy('id');

        if ($request->filled('category_id')) {
            $query->where('category_id', (int) $request->input('category_id'));
        }

        if ($request->filled('placement_id')) {
            $query->where('placement_id', (int) $request->input('placement_id'));
        }

        $rows = $query->get()->map(function (Gallery $g) use ($lang) {
            $title = $lang === 'en' && ! empty($g->title_en) ? $g->title_en : $g->title_id;
            $desc = $lang === 'en' && ! empty($g->description_en) ? $g->description_en : $g->description_id;
            $catName = $g->category
                ? ($lang === 'en' && ! empty($g->category->name_en) ? $g->category->name_en : $g->category->name)
                : null;

            return [
                'id' => $g->id,
                'title' => $title,
                'title_id' => $g->title_id,
                'title_en' => $g->title_en,
                'description' => $desc,
                'description_id' => $g->description_id,
                'description_en' => $g->description_en,
                'category_id' => $g->category_id,
                'category' => $g->category ? [
                    'id' => $g->category->id,
                    'name' => $catName,
                ] : null,
                'placement_id' => $g->placement_id,
                'placement' => $g->placement ? [
                    'id' => $g->placement->id,
                    'name' => $g->placement->name,
                ] : null,
                'image' => $g->image,
                'image_url' => $g->image_url,
                'sort_order' => $g->sort_order,
                'created_at' => $g->created_at,
            ];
        });

        return response()->json($rows);
    }

    public function galleryCategories(Request $request): JsonResponse
    {
        if (! Schema::hasTable('gallery_categories')) {
            return response()->json([]);
        }

        $lang = $request->input('lang', 'id') === 'en' ? 'en' : 'id';

        $rows = GalleryCategory::orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (GalleryCategory $c) => [
                'id' => $c->id,
                'name' => $lang === 'en' && ! empty($c->name_en) ? $c->name_en : $c->name,
                'name_id' => $c->name,
                'name_en' => $c->name_en,
            ]);

        return response()->json($rows);
    }

    public function galleryPlacements(): JsonResponse
    {
        if (! Schema::hasTable('gallery_placements')) {
            return response()->json([]);
        }

        return response()->json(
            GalleryPlacement::orderBy('sort_order')
                ->orderBy('id')
                ->get(['id', 'name'])
        );
    }

    public function gallerySection(Request $request): JsonResponse
    {
        $lang = $request->input('lang', 'id') === 'en' ? 'en' : 'id';
        $section = Schema::hasTable('page_sections')
            ? PageSection::where('section_key', 'gallery')->first()
            : null;

        if (! $section) {
            return response()->json([
                'title' => $lang === 'en' ? 'Moments in Our Journey' : 'Momen dalam Perjalanan Kami',
                'description' => $lang === 'en'
                    ? 'Documentation of various activities, projects, and important milestones in the journey of PT. Wavetek.'
                    : 'Dokumentasi berbagai aktivitas, proyek, dan pencapaian penting dalam perjalanan PT. Wavetek.',
            ]);
        }

        return response()->json([
            'title' => $lang === 'en' && ! empty($section->title_en) ? $section->title_en : $section->title_id,
            'description' => $lang === 'en' && ! empty($section->description_en) ? $section->description_en : $section->description_id,
        ]);
    }
}
