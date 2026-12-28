<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->renameColumn('name', 'full_name');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('full_name', 150)->change();
            $table->string('phone_number', 20)->nullable();
            $table->enum('role', ['STUDENT', 'INSTRUCTOR', 'ADMIN'])->default('STUDENT');
            $table->enum('status', ['ACTIVE', 'BLOCKED'])->default('ACTIVE');
            $table->boolean('is_adult_confirmed')->default(false);
            $table->text('bio')->nullable();
            $table->enum('locale', ['km', 'en'])->default('km');
            $table->timestamp('last_login_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['phone_number', 'role', 'status', 'is_adult_confirmed', 'bio', 'locale', 'last_login_at']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->renameColumn('full_name', 'name');
        });
    }
};
