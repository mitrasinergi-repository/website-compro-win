<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gallery', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')
                ->nullable()
                ->constrained('gallery_categories')
                ->nullOnDelete();
            $table->foreignId('placement_id')
                ->nullable()
                ->constrained('gallery_placements')
                ->nullOnDelete();
            $table->string('title_id', 150)->nullable();
            $table->string('title_en', 150)->nullable();
            $table->text('description_id')->nullable();
            $table->text('description_en')->nullable();
            $table->string('image');
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        if (! Schema::hasTable('page_sections')) {
            Schema::create('page_sections', function (Blueprint $table) {
                $table->id();
                $table->string('section_key', 100)->unique();
                $table->string('title_id', 255)->nullable();
                $table->string('title_en', 255)->nullable();
                $table->text('description_id')->nullable();
                $table->text('description_en')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('gallery');
        Schema::dropIfExists('gallery_placements');
        Schema::dropIfExists('gallery_categories');
    }
};