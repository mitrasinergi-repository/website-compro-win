<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MenuSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();
        $m = fn ($id, $title, $route, $icon, $dd, $parent, $order) => [
            'id' => $id,
            'title' => $title,
            'route' => $route,
            'icon' => $icon,
            'is_dropdown' => $dd,
            'parent_id' => $parent,
            'sort_order' => $order,
            'is_active' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ];

        DB::table('menus')->insertOrIgnore([
            $m(1,  'Dashboard',       'dashboard',              'fas fa-home',         false, null, 1),
            $m(2,  'Manajemen User',  null,                     'fas fa-user-lock',    true,  null, 2),
            $m(3,  'Company Profile', 'compro',                 'fas fa-building',     false, null, 3),
            $m(5,  'Client',          'client',                 'fas fa-user-friends', false, null, 5),
            $m(6,  'Job',             'jobs',                   'fas fa-handshake',    false, null, 6),
            $m(7,  'Service',         'service',                'fas fa-cog',          false, null, 7),
            $m(8,  'Gallery',         'gallery/gallery_upload', 'fas fa-folder',       false, null, 9),
            $m(9,  'Message',         'message',                'fas fa-envelope',     false, null, 10),
            $m(10, 'Config Email',    'config_mail',            'fas fa-cog',          false, null, 11),
            $m(11, 'Users',           'users',                  'fas fa-users',        false, 2,    1),
            $m(12, 'User Group',      'usergroup',              'fas fa-shield-alt',   false, 2,    2),
            $m(13, 'Menu Management', 'menus',                  'fas fa-bars',         false, 2,    3),
            $m(14, 'Proyek',          'project',                'fas fa-briefcase',    false, null, 8),
            // $m(16, 'Kategori Proyek', 'project_category',       'fas fa-tags',         false, null, 9),
            $m(15, 'Hero Section',    'hero',                   'fas fa-images',       false, null, 12),
            $m(16, 'Produk',          'product/product_list',   'fas fa-box-open',     false, null, 7),
            $m(16, 'Solutions',        'solutions',              'fas fa-lightbulb',    false, null, 13),
        ]);
    }
}