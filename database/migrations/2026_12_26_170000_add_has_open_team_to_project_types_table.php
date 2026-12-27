<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('project_types', function (Blueprint $table) {
            $table->boolean('has_open_team')->default(false)->after('requires_academic_advisor');
        });

        // Types without periods already had an open team; keep it that way.
        DB::table('project_types')
            ->where('requires_academic_advisor', false)
            ->update(['has_open_team' => true]);
    }

    public function down(): void
    {
        Schema::table('project_types', function (Blueprint $table) {
            $table->dropColumn('has_open_team');
        });
    }
};
