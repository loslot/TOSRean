<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('course_sections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->string('title', 200);
            $table->unsignedInteger('position')->default(1);
            $table->timestamps();
        });

        Schema::create('lessons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('section_id')->constrained('course_sections')->cascadeOnDelete();
            $table->string('title', 200);
            $table->enum('type', ['VIDEO', 'TEXT', 'CODE']);
            $table->string('video_url')->nullable();
            $table->longText('content')->nullable();
            $table->unsignedSmallInteger('duration_minutes')->nullable();
            $table->boolean('is_preview')->default(false);
            $table->unsignedInteger('position')->default(1);
            $table->timestamps();
        });

        Schema::create('code_challenges', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->unique()->constrained()->cascadeOnDelete();
            $table->enum('language', ['javascript', 'python', 'html']);
            $table->text('starter_code');
            $table->text('solution_code');
            $table->timestamps();
        });

        Schema::create('challenge_tests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('challenge_id')->constrained('code_challenges')->cascadeOnDelete();
            $table->string('name', 150);
            $table->string('code', 500);
            $table->unsignedInteger('position')->default(1);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('challenge_tests');
        Schema::dropIfExists('code_challenges');
        Schema::dropIfExists('lessons');
        Schema::dropIfExists('course_sections');
    }
};
