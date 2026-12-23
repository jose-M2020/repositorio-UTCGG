<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Projects created by staff without a student have no generation and may have no level. */
    public function up(): void
    {
        Schema::table('repositories', function (Blueprint $table): void {
            $table->foreignId('education_level_id')->nullable()->change();
            $table->string('generation')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('repositories', function (Blueprint $table): void {
            $table->foreignId('education_level_id')->nullable(false)->change();
            $table->string('generation')->nullable(false)->change();
        });
    }
};
