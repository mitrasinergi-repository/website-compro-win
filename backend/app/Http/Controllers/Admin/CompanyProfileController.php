<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CompanyProfile;
use Illuminate\Http\Request;

class CompanyProfileController extends Controller
{

    // Get company profile data.
    public function show()
    {
        $companyProfile = CompanyProfile::with([
            'aboutImage1',
            'aboutImage2',
            'aboutImage3',
            'visionMissionImage',
        ])->first();

        // if (!$companyProfile) {
        //     return response()->json([
        //         'message' => 'Company profile data not found.',
        //     ], 404);
        // }

        return response()->json([
            'message' => 'Company profile data retrieved successfully.',
            'data' => $companyProfile,
        ]);
    }

    // Update company profile data.
    public function update(Request $request)
    {
        $validated = $request->validate([
            'company_name' => 'nullable|string|max:255',
            'address' => 'nullable|string',
            'phone' => 'nullable|string|max:30',
            'email' => 'nullable|email|max:255',
            'google_maps_url' => 'nullable|url|max:1000',
            'company_profile_video_url' => 'nullable|url|max:1000',

            'about_description_id' => 'nullable|string',
            'about_description_en' => 'nullable|string',
            'vision_id' => 'nullable|string',
            'vision_en' => 'nullable|string',
            'mission_id' => 'nullable|string',
            'mission_en' => 'nullable|string',

            'tagline_id' => 'nullable|string|max:500',
            'tagline_en' => 'nullable|string|max:500',
            'tagline_subtitle_id' => 'nullable|string',
            'tagline_subtitle_en' => 'nullable|string',

            'about_image_1_id' => 'nullable|integer|exists:gallery,id',
            'about_image_2_id' => 'nullable|integer|exists:gallery,id',
            'about_image_3_id' => 'nullable|integer|exists:gallery,id',
            'vision_mission_image_id' => 'nullable|integer|exists:gallery,id',
        ]);

        $companyProfile = CompanyProfile::first();

        if (!$companyProfile) {
            return response()->json([
                'message' => 'Company profile data not found.',
            ], 404);
        }

        $companyProfile->update($validated);

        return response()->json([
            'message' => 'Company profile updated successfully.',
            'data' => $companyProfile->fresh()->load([
                'aboutImage1',
                'aboutImage2',
                'aboutImage3',
                'visionMissionImage',
            ]),
        ]);
    }
}
