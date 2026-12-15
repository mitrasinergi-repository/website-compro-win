<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mail_configs', function (Blueprint $table) {
            $table->id();
            $table->string('host')->nullable();
            $table->unsignedInteger('port')->default(465);
            $table->string('username')->nullable();
            $table->string('password')->nullable();
            $table->string('secure', 20)->nullable()->default('SSL'); // SSL | TLS | null
            $table->string('from_email')->nullable(); // Email Pengirim
            $table->string('from_name')->nullable();  // Nama Pengirim
            $table->string('to_email')->nullable();   // Kirim Ke
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mail_configs');
    }
};