<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')
                ->nullable()
                ->constrained('product_categories')
                ->nullOnDelete();
            $table->string('name', 200);
            $table->string('name_en', 200)->nullable();
            $table->string('slug', 220)->unique();
            $table->string('industry_tag', 120)->nullable();
            $table->string('industry_tag_en', 120)->nullable();
            $table->string('principal_name', 150)->nullable();
            $table->text('summary');
            $table->text('summary_en')->nullable();
            $table->longText('description')->nullable();
            $table->longText('description_en')->nullable();
            $table->json('features')->nullable();
            $table->json('features_en')->nullable();
            $table->string('image')->nullable();
            $table->string('datasheet')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->boolean('show_on_compro')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};