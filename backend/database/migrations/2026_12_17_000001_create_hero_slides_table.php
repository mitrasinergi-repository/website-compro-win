<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hero_slides', function (Blueprint $table) {
            $table->id();
            $table->string('image')->nullable();
            $table->string('title_id');
            $table->string('title_en');
            $table->text('subtitle_id')->nullable();
            $table->text('subtitle_en')->nullable();

            $table->string('primary_button_text_id', 100)->nullable();
            $table->string('primary_button_text_en', 100)->nullable();
            $table->string('primary_button_url', 255)->nullable();

            $table->string('secondary_button_text_id', 100)->nullable();
            $table->string('secondary_button_text_en', 100)->nullable();
            $table->string('secondary_button_url', 255)->nullable();

            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // Pastikan permission dan menu Hero Section terdaftar jika tabel RBAC sudah ada
        if (Schema::hasTable('permissions')) {
            $routes = [
                'hero',
                'admin/hero-slides',
                'admin/hero-slides/{id}',
            ];

            foreach ($routes as $route) {
                DB::table('permissions')->insertOrIgnore([
                    'module' => 'hero',
                    'route' => $route,
                ]);
            }

            if (Schema::hasTable('group_permissions')) {
                $permIds = DB::table('permissions')
                    ->where('module', 'hero')
                    ->pluck('id');

                foreach ($permIds as $permId) {
                    DB::table('group_permissions')->insertOrIgnore([
                        'group_id' => 1,
                        'permission_id' => $permId,
                    ]);
                    DB::table('group_permissions')->insertOrIgnore([
                        'group_id' => 2,
                        'permission_id' => $permId,
                    ]);
                }
            }
        }

        if (Schema::hasTable('menus')) {
            $exists = DB::table('menus')->where('route', 'hero')->exists();
            if (! $exists) {
                $now = now();
                DB::table('menus')->insert([
                    'title' => 'Hero Section',
                    'route' => 'hero',
                    'icon' => 'fas fa-images',
                    'is_dropdown' => false,
                    'parent_id' => null,
                    'sort_order' => 4,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('hero_slides');
    }
};
