<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('company_profiles', function (Blueprint $table) {
            $table->foreignId('about_image_1_id')
                ->nullable()
                ->constrained('gallery')
                ->restrictOnDelete();

            $table->foreignId('about_image_2_id')
                ->nullable()
                ->constrained('gallery')
                ->restrictOnDelete();

            $table->foreignId('about_image_3_id')
                ->nullable()
                ->constrained('gallery')
                ->restrictOnDelete();

            $table->foreignId('vision_mission_image_id')
                ->nullable()
                ->constrained('gallery')
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('company_profiles', function (Blueprint $table) {
            $table->dropForeign(['about_image_1_id']);
            $table->dropForeign(['about_image_2_id']);
            $table->dropForeign(['about_image_3_id']);
            $table->dropForeign(['vision_mission_image_id']);

            $table->dropColumn([
                'about_image_1_id',
                'about_image_2_id',
                'about_image_3_id',
                'vision_mission_image_id',
            ]);
        });
    }
};
