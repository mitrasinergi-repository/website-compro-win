<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')
                ->nullable()
                ->constrained('project_categories')
                ->nullOnDelete();
            $table->string('title', 200);
            $table->string('title_en', 200)->nullable();
            $table->string('slug', 220)->unique();
            $table->string('client_name', 150)->nullable();
            $table->string('project_year', 20)->nullable();
            $table->text('summary');
            $table->text('summary_en')->nullable();
            $table->longText('description')->nullable();
            $table->longText('description_en')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->boolean('show_on_compro')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};