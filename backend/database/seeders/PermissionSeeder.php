<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $map = [
            'dashboard' => ['dashboard'],
            'users'     => ['users', 'users/get_by_id', 'users/add', 'users/edit', 'users/delete'],
            'usergroup' => ['usergroup', 'usergroup/get_by_id', 'usergroup/add', 'usergroup/edit', 'usergroup/delete'],
            'menu'      => ['menus', 'menus/get_by_id', 'menus/add', 'menus/edit', 'menus/delete'],
            'compro'    => ['compro', 'admin/company-profile', 'admin/company-values', 'admin/company-values/{id}', 'admin/company-social-media', 'admin/company-social-media/{id}'],
            'jobs'      => ['jobs', 'jobs/add', 'jobs/edit', 'jobs/delete'],
            'client'    => ['client', 'client/add', 'client/edit', 'client/delete'],
            'service'   => ['service', 'service/add', 'service/edit', 'service/delete', 'admin/services', 'admin/services/{id}'],
            'solutions'  => ['solution', 'solution/add', 'solution/edit', 'solution/delete', 'admin/solutions', 'admin/solutions/{id}'],
            'message'   => ['message', 'message/get_by_id', 'message/mark_read', 'message/delete'],
        ];

        foreach ($map as $module => $routes) {
            foreach ($routes as $route) {
                DB::table('permissions')->insertOrIgnore([
                    'module' => $module,
                    'route' => $route,
                ]);
            }
        }

        // Super Admin (group_id = 1): mendapat semua izin
        $allIds = DB::table('permissions')->pluck('id');
        foreach ($allIds as $id) {
            DB::table('group_permissions')->insertOrIgnore([
                'group_id' => 1,
                'permission_id' => $id,
            ]);
        }

        // Admin Panel (group_id = 2): izin konten tanpa manajemen user/menu/group
        $contentModules = ['dashboard', 'client', 'service', 'jobs', 'compro', 'solutions'];
        $contentIds = DB::table('permissions')->whereIn('module', $contentModules)->pluck('id');
        foreach ($contentIds as $id) {
            DB::table('group_permissions')->insertOrIgnore([
                'group_id' => 2,
                'permission_id' => $id,
            ]);
        }
    }
}