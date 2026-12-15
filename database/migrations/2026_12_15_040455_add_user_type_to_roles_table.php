<?php

use App\Enums\UserType;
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
            $table->string('user_type', 32)->nullable()->after('guard_name');
            $table->index('user_type');
        });

        $map = [
            UserRoles::STUDENT => UserType::Academic->value,
            UserRoles::TEACHER => UserType::Workforce->value,
            UserRoles::CAREER_DIRECTOR => UserType::Workforce->value,
            UserRoles::ADMIN => UserType::Staff->value,
            UserRoles::DIRECTOR => UserType::Staff->value,
        ];

        foreach ($map as $roleName => $userType) {
            DB::table('roles')
                ->where('name', $roleName)
                ->where('guard_name', 'web')
                ->update(['user_type' => $userType]);
        }

        // Legacy custom roles without a type default to staff (previous implicit behavior).
        DB::table('roles')
            ->whereNull('user_type')
            ->update(['user_type' => UserType::Staff->value]);
    }

    public function down(): void
    {
        Schema::table('roles', function (Blueprint $table): void {
            $table->dropIndex(['user_type']);
            $table->dropColumn('user_type');
        });
    }
};
