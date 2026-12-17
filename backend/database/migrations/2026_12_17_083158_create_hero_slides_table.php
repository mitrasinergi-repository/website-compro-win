<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('hero_slides')) {
            Schema::create('hero_slides', function (Blueprint $table) {
                $table->id();
                $table->string('image');
                $table->string('title_id', 255);
                $table->string('title_en', 255)->nullable();
                $table->text('description_id')->nullable();
                $table->text('description_en')->nullable();

                // Tombol Hijau (Primary CTA - dinamis per slide)
                $table->string('primary_btn_label_id', 100)->default('Jelajahi Produk');
                $table->string('primary_btn_label_en', 100)->nullable()->default('Explore Products');
                $table->string('primary_btn_url', 255)->nullable()->default('/products');

                // Tombol Putih (Secondary CTA - tetap / tidak berubah)
                $table->string('secondary_btn_label_id', 100)->default('Hubungi Tim Kami');
                $table->string('secondary_btn_label_en', 100)->nullable()->default('Contact Our Team');
                $table->string('secondary_btn_url', 255)->nullable()->default('/contact');

                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        } else {
            Schema::table('hero_slides', function (Blueprint $table) {
                if (! Schema::hasColumn('hero_slides', 'primary_btn_label_id')) {
                    $table->string('primary_btn_label_id', 100)->default('Jelajahi Produk')->after('description_en');
                }
                if (! Schema::hasColumn('hero_slides', 'primary_btn_label_en')) {
                    $table->string('primary_btn_label_en', 100)->nullable()->default('Explore Products')->after('primary_btn_label_id');
                }
                if (! Schema::hasColumn('hero_slides', 'primary_btn_url')) {
                    $table->string('primary_btn_url', 255)->nullable()->default('/products')->after('primary_btn_label_en');
                }
                if (! Schema::hasColumn('hero_slides', 'secondary_btn_label_id')) {
                    $table->string('secondary_btn_label_id', 100)->default('Hubungi Tim Kami')->after('primary_btn_url');
                }
                if (! Schema::hasColumn('hero_slides', 'secondary_btn_label_en')) {
                    $table->string('secondary_btn_label_en', 100)->nullable()->default('Contact Our Team')->after('secondary_btn_label_id');
                }
                if (! Schema::hasColumn('hero_slides', 'secondary_btn_url')) {
                    $table->string('secondary_btn_url', 255)->nullable()->default('/contact')->after('secondary_btn_label_en');
                }
                if (! Schema::hasColumn('hero_slides', 'sort_order')) {
                    $table->unsignedInteger('sort_order')->default(0);
                }
                if (! Schema::hasColumn('hero_slides', 'is_active')) {
                    $table->boolean('is_active')->default(true);
                }
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('hero_slides');
    }
};