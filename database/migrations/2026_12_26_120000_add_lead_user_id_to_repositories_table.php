<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Alumno titular: the academic user the project was created for (REP-R30). */
    public function up(): void
    {
        Schema::table('repositories', function (Blueprint $table): void {
            $table->foreignId('lead_user_id')
                ->nullable()
                ->after('project_period_id')
                ->constrained('users')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('repositories', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('lead_user_id');
        });
    }
};
