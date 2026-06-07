<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class QuizSession extends Model
{
    protected $fillable = ['user_id', 'quiz_date', 'wrong_attempts', 'correct_answers', 'total_duration_seconds', 'status'];

    public function user() {
        return $this->belongsTo(User::class);
    }
}