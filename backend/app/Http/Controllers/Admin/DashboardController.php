<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $hasVisits = Schema::hasTable('visitor_logs');
        $totalVisits = $hasVisits ? DB::table('visitor_logs')->count() : 0;
        $todayVisits = $hasVisits ? DB::table('visitor_logs')->whereDate('created_at', today())->count() : 0;

        $devices = [
            'desktop' => $hasVisits ? DB::table('visitor_logs')->where('device', 'Desktop')->count() : 0,
            'smartphone' => $hasVisits ? DB::table('visitor_logs')->where('device', 'Smartphone')->count() : 0,
            'tablet' => $hasVisits ? DB::table('visitor_logs')->where('device', 'Tablet')->count() : 0,
        ];

        $recentVisits = $hasVisits
            ? DB::table('visitor_logs')
                ->orderByDesc('created_at')
                ->limit(10)
                ->get()
                ->map(fn ($row) => [
                    'id' => $row->id,
                    'ip_address' => $row->ip_address,
                    'device' => $row->device,
                    'os' => $row->os,
                    'browser' => $row->browser,
                    'user_agent' => $row->user_agent,
                    'visited_at' => (string) $row->created_at,
                ])
            : [];

        return response()->json([
            'data' => [
                'stats' => [
                    'total_visits' => $totalVisits,
                    'today_visits' => $todayVisits,
                    'total_clients' => Schema::hasTable('clients') ? DB::table('clients')->count() : 0,
                    'total_projects' => Schema::hasTable('projects') ? DB::table('projects')->count() : 0,
                    'total_galleries' => Schema::hasTable('galleries') ? DB::table('galleries')->count() : 0,
                    'total_messages' => Schema::hasTable('messages') ? DB::table('messages')->count() : 0,
                ],
                'devices' => $devices,
                'recent_visits' => $recentVisits,
            ],
        ]);
    }
}
