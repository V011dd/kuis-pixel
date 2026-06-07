<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Quiz extends Model
{
    use HasFactory;

    protected $fillable = ['question', 'type', 'image_path', 'options', 'correct_answer', 'available_at'];

    // Cast kolom options otomatis menjadi array/object PHP saat dipanggil
    protected $casts = [
        'options' => 'array',
    ];
}