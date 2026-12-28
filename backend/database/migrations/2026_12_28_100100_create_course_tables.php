<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name_km', 100);
            $table->string('name_en', 100);
            $table->string('slug', 120)->unique();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('courses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('instructor_id')->constrained('users');
            $table->foreignId('category_id')->constrained();
            $table->string('title', 200);
            $table->string('slug', 220)->unique();
            $table->string('short_description', 300);
            $table->text('description')->nullable();
            $table->string('thumbnail_path')->nullable();
            $table->enum('level', ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'])->default('BEGINNER');
            $table->enum('language', ['km', 'en'])->default('km');
            $table->enum('status', ['DRAFT', 'PENDING', 'PUBLISHED', 'REJECTED'])->default('DRAFT');
            $table->string('rejection_reason', 500)->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users');
            $table->timestamp('published_at')->nullable();
            $table->softDeletes();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('courses');
        Schema::dropIfExists('categories');
    }
};
