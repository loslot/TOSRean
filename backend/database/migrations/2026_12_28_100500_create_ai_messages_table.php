<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ai_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->foreignId('lesson_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('challenge_id')->nullable()->constrained('code_challenges')->nullOnDelete();
            $table->enum('type', ['ASK', 'HINT', 'FIX', 'FEEDBACK']);
            $table->unsignedTinyInteger('hint_level')->nullable();
            $table->string('question', 1000)->nullable();
            $table->text('code')->nullable();
            $table->text('answer')->nullable();
            $table->unsignedInteger('input_tokens')->default(0);
            $table->unsignedInteger('output_tokens')->default(0);
            $table->timestamp('created_at')->useCurrent();
            $table->index(['user_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_messages');
    }
};
