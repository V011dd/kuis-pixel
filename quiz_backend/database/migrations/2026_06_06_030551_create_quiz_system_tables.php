<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'role')) {
                $table->enum('role', ['admin', 'user'])->default('user')->after('password');
            }
            if (!Schema::hasColumn('users', 'avatar')) {
                $table->string('avatar')->nullable()->after('role');
            }
            if (!Schema::hasColumn('users', 'avatar_updated_at')) {
                $table->date('avatar_updated_at')->nullable()->after('avatar');
            }
        });

        Schema::create('quizzes', function (Blueprint $table) {
            $table->id();
            $table->string('question');
            $table->enum('type', ['pilihan_ganda', 'drag_drop', 'tebak_gambar', 'sorting']);
            $table->string('image_path')->nullable();
            $table->json('options'); 
            $table->string('correct_answer');
            $table->date('available_at');
            $table->timestamps();
        });

        Schema::create('quiz_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->date('quiz_date');
            $table->integer('wrong_attempts')->default(0); 
            $table->integer('correct_answers')->default(0);
            $table->integer('total_duration_seconds')->default(0);
            $table->enum('status', ['ongoing', 'completed', 'game_over'])->default('ongoing');
            $table->timestamps();
        });

        Schema::create('leaderboards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->integer('total_score')->default(0);
            $table->integer('total_duration_seconds')->default(0);
            $table->string('period'); 
            $table->boolean('is_archived')->default(false); 
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('leaderboards');
        Schema::dropIfExists('quiz_sessions');
        Schema::dropIfExists('quizzes');
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'avatar', 'avatar_updated_at']);
        });
    }
};