<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    
    public function up(): void
    {
        Schema::create('company_social_media', function (Blueprint $table) {
            $table->id();

            $table->string('platform', 50);
            $table->string('url', 1000);

            $table->unsignedInteger('sort_order')->default(0);
            
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('company_social_media');
    }
};
