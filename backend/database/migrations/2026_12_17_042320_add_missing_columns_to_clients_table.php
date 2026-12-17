<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('clients', function (Blueprint $table) {
            if (! Schema::hasColumn('clients', 'logo')) {
                $table->string('logo')->nullable();
            }
            if (! Schema::hasColumn('clients', 'website_url')) {
                $table->string('website_url')->nullable();
            }
            if (! Schema::hasColumn('clients', 'show_on_compro')) {
                $table->boolean('show_on_compro')->default(true);
            }
            if (! Schema::hasColumn('clients', 'sort_order')) {
                $table->unsignedInteger('sort_order')->default(0);
            }
        });
    }

    public function down(): void
    {
        Schema::table('clients', function (Blueprint $table) {
            foreach (['sort_order', 'show_on_compro', 'website_url', 'logo'] as $col) {
                if (Schema::hasColumn('clients', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};