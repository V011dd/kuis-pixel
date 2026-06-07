<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Leaderboard extends Model
{
    protected $fillable = ['user_id', 'total_score', 'total_duration_seconds', 'period', 'is_archived'];

    public function user() {
        return $this->belongsTo(User::class);
    }
}