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
            'client'    => ['client', 'client/data', 'client/section', 'client/update_section', 'client/add', 'client/edit', 'client/delete'],
            'service'   => ['service', 'service/add', 'service/edit', 'service/delete', 'admin/services', 'admin/services/{id}'],
            'solutions'  => ['solution', 'solution/add', 'solution/edit', 'solution/delete', 'admin/solutions', 'admin/solutions/{id}'],
            'hero'       => ['hero', 'admin/hero-slides', 'admin/hero-slides/{id}'],
            'message'   => ['message', 'message/get_by_id', 'message/mark_read', 'message/delete'],
            'project' => ['project', 'project/get_by_id', 'project/add', 'project/edit', 'project/delete', 'project_category', 'project_category/get_by_id', 'project_category/add', 'project_category/edit', 'project_category/delete', 'project_image', 'project_image/add', 'project_image/set_primary', 'project_image/update', 'project_image/delete'],
            'gallery' => ['gallery/gallery_upload','gallery/gallery_upload/get_gallery','gallery/gallery_upload/data','gallery/gallery_upload/categories','gallery/gallery_upload/placements','gallery/gallery_upload/section','gallery/gallery_upload/update_section','gallery/gallery_upload/add','gallery/gallery_upload/edit','gallery/gallery_upload/delete'],
            'gallery_category' => ['gallery_category', 'gallery_category/data', 'gallery_category/add', 'gallery_category/edit', 'gallery_category/edit', 'gallery_category/delete'],
            'gallery_placement' => ['gallery_placement', 'gallery_placement/data', 'gallery_placement/add', 'gallery_placement/edit', 'gallery_placement/delete'],
            'product' => ['product/product_list','product/product_list/get_product','product/product_list/data','product/product_list/categories','product/product_list/section','product/product_list/update_section','product/product_list/add','product/product_list/edit','product/product_list/delete'],
            'product_category' => ['product_category','product_category/data','product_category/add','product_category/edit','product_category/delete'],
            'config_mail' => ['config_mail', 'config_mail/data', 'config_mail/save', 'config_mail/update'],
            'hero' => ['hero', 'hero/data', 'hero/add', 'hero/edit', 'hero/delete',],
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
        $contentModules = ['dashboard', 'client', 'service', 'jobs', 'compro', 'solutions', 'hero'];
        $contentIds = DB::table('permissions')->whereIn('module', $contentModules)->pluck('id');
        foreach ($contentIds as $id) {
            DB::table('group_permissions')->insertOrIgnore([
                'group_id' => 2,
                'permission_id' => $id,
            ]);
        }
    }
}