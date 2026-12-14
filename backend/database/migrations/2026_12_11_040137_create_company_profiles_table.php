<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('company_profiles', function (Blueprint $table) {
            $table->id();

             // Company Information
            $table->string('company_name')->nullable();
            $table->text('address')->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('email')->nullable();
            $table->string('google_maps_url', 1000)->nullable();

            // Company Profile Video
            $table->string('company_profile_video_url', 1000)->nullable();

            // About Description
            $table->longText('about_description_id')->nullable();
            $table->longText('about_description_en')->nullable();

            // Vision
            $table->longText('vision_id')->nullable();
            $table->longText('vision_en')->nullable();

            // Mission
            $table->longText('mission_id')->nullable();
            $table->longText('mission_en')->nullable();

            // Tagline
            $table->string('tagline_id', 500)->nullable();
            $table->string('tagline_en', 500)->nullable();
            $table->text('tagline_subtitle_id')->nullable();
            $table->text('tagline_subtitle_en')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('company_profiles');
    }
};
