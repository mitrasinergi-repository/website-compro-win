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
        Schema::create('visitor_logs', function (Blueprint $table) {
            $table->id();
            $table->string('ip_address', 45)-> nullable();
            $table->string('device', 30)-> default('Dekstop');
            $table->string('os', 30)-> default('Unknown');
            $table->string('browser', 30)-> default('Unknown');
            $table->text('user_agent')-> nullable();
            $table->timestamps();
        });
    }

    
    public function down(): void
    {
        Schema::dropIfExists('visitor_logs');
    }
};
