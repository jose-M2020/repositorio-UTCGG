<?php

use App\Support\Permissions;
use App\Support\UserRoles;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('repositories', function (Blueprint $table) {
            $table->timestamp('featured_at')->nullable()->index()->after('is_public');
        });

        // Existing installs: grant it here, because running PermissionsSeeder
        // again would reset the roles that were customized.
        $director = Role::query()->where('name', UserRoles::DIRECTOR)->where('guard_name', 'web')->first();

        if ($director !== null) {
            $permission = Permission::query()->firstOrCreate(
                ['name' => Permissions::REPOSITORIES_FEATURE, 'guard_name' => 'web'],
                ['description' => 'Destacar proyectos en la página de inicio'],
            );
            app(PermissionRegistrar::class)->forgetCachedPermissions();
            $director->givePermissionTo($permission);
        }
    }

    public function down(): void
    {
        Permission::query()->where('name', 'repositories.feature')->delete();
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        Schema::table('repositories', function (Blueprint $table) {
            $table->dropIndex(['featured_at']);
            $table->dropColumn('featured_at');
        });
    }
};
