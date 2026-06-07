<?php

namespace Database\Seeders;

use App\Models\Quiz;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon; // Pastikan import Carbon dipasang di atas

class QuizSeeder extends Seeder
{
    public function run(): void
    {
        // Ambil tanggal hari ini secara dinamis (Format: YYYY-MM-DD)
        $today = Carbon::now('Asia/Makassar')->toDateString();

        // 1. Tipe Soal Drag & Drop
        Quiz::create([
            'question' => 'Cocokkan teknologi pemrograman berikut dengan kategori layer ekosistem yang tepat!',
            'type' => 'drag_drop',
            'options' => [
                'items' => ['Tailwind CSS', 'Laravel 11'],
                'containers' => ['Frontend', 'Backend']
            ],
            'correct_answer' => 'Frontend:Tailwind CSS,Backend:Laravel 11',
            'available_at' => $today // <-- Tambahkan ini agar database tidak menolak
        ]);

        // 2. Tipe Soal Sorting
        Quiz::create([
            'question' => 'Urutkan siklus hidup pengembangan sistem (SDLC) dari tahap awal!',
            'type' => 'sorting',
            'options' => ['Planning', 'Design', 'Coding', 'Testing', 'Deployment'],
            'correct_answer' => 'Planning,Design,Coding,Testing,Deployment',
            'available_at' => $today // <-- Tambahkan ini
        ]);

        // 3. Tipe Soal Pilihan Ganda
        Quiz::create([
            'question' => 'Manakah framework PHP modern yang menggunakan arsitektur MVC?',
            'type' => 'pilihan_ganda',
            'options' => ['React', 'Laravel', 'Tailwind', 'Django'],
            'correct_answer' => 'Laravel',
            'available_at' => $today // <-- Tambahkan ini
        ]);
    }
}