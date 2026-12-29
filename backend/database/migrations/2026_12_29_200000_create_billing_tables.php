<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('plans', function (Blueprint $table) {
            $table->id();
            $table->enum('code', ['FREE', 'PLUS_MONTH', 'PLUS_SEMESTER'])->unique();
            $table->string('name', 100);
            $table->unsignedInteger('price_khr')->default(0);
            $table->unsignedSmallInteger('duration_days')->nullable();
            $table->unsignedSmallInteger('ai_daily_limit');
            $table->boolean('is_active')->default(true);
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->foreignId('plan_id')->constrained();
            $table->unsignedInteger('amount_khr');
            $table->string('bank_reference', 50)->unique();
            $table->enum('status', ['PENDING', 'CONFIRMED', 'REJECTED'])->default('PENDING');
            $table->foreignId('reviewed_by')->nullable()->constrained('users');
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->foreignId('plan_id')->constrained();
            $table->foreignId('payment_id')->unique()->constrained();
            // Not timestamp(): older MariaDB versions refuse two required timestamps in one table.
            $table->dateTime('starts_at');
            $table->dateTime('ends_at')->index();
        });

        // Here and not in the seeder, because the live server only runs migrations.
        DB::table('plans')->insert([
            ['code' => 'FREE', 'name' => 'Free', 'price_khr' => 0, 'duration_days' => null, 'ai_daily_limit' => 5],
            ['code' => 'PLUS_MONTH', 'name' => 'Plus Month', 'price_khr' => 12000, 'duration_days' => 30, 'ai_daily_limit' => 40],
            ['code' => 'PLUS_SEMESTER', 'name' => 'Plus Semester', 'price_khr' => 48000, 'duration_days' => 150, 'ai_daily_limit' => 40],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('subscriptions');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('plans');
    }
};
