<?php

use App\Support\UserRoles;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('roles', function (Blueprint $table): void {
            $table->string('label')->nullable()->after('name');
        });

        $systemLabels = [
            UserRoles::ADMIN => 'Administrador',
            UserRoles::DIRECTOR => 'Director',
            UserRoles::CAREER_DIRECTOR => 'Director de carrera',
            UserRoles::TEACHER => 'Docente',
            UserRoles::STUDENT => 'Alumno',
        ];

        foreach ($systemLabels as $name => $label) {
            DB::table('roles')
                ->where('name', $name)
                ->where('guard_name', 'web')
                ->update(['label' => $label]);
        }

        // Custom roles: fall back to the technical name until edited.
        DB::table('roles')
            ->whereNull('label')
            ->update(['label' => DB::raw('name')]);
    }

    public function down(): void
    {
        Schema::table('roles', function (Blueprint $table): void {
            $table->dropColumn('label');
        });
    }
};
