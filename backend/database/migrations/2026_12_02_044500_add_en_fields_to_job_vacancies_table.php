<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('job_vacancies', function (Blueprint $table) {
            $table->string('title_en')->nullable()->after('title');
            $table->string('departments_en')->nullable()->after('departments');
            $table->string('employment_type_en', 100)->nullable()->after('employment_type');
            $table->string('location_en')->nullable()->after('location');
            $table->json('specifications_en')->nullable()->after('specifications');
        });
    }

    public function down(): void
    {
        Schema::table('job_vacancies', function (Blueprint $table) {
            $table->dropColumn([
                'title_en',
                'departments_en',
                'employment_type_en',
                'location_en',
                'specifications_en',
            ]);
        });
    }
};