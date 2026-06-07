<?php

use Illuminate\Support\Facades\Schedule;
use App\Models\Leaderboard;
use App\Models\User;
use Carbon\Carbon;

/**
 * [Siklus Bulanan F]: Arsip Peringkat & Monthly Reset Otomatis
 * Dieksekusi otomatis oleh sistem server setiap tanggal 1 di bulan baru tepat pukul 00:00
 */
Schedule::call(function () {
    // 1. Ambil penanda string bulan yang baru saja berakhir (Contoh: "2026-05")
    $lastMonth = Carbon::now('Asia/Makassar')->subMonth()->format('Y-m');
    
    // 2. Ambil penanda string bulan baru yang akan dimulai hari ini (Contoh: "2026-06")
    $currentMonth = Carbon::now('Asia/Makassar')->format('Y-m');

    // 3. Kunci dan pindahkan seluruh baris peringkat berjalan bulan lalu menjadi Arsip Historis
    Leaderboard::where('period', $lastMonth)
        ->where('is_archived', false)
        ->update(['is_archived' => true]);

    // 4. Reset Musim Baru: Buat wadah rekapitulasi poin kosong (0) untuk seluruh user aktif di bulan baru
    $users = User::where('role', 'user')->get();
    
    foreach ($users as $user) {
        Leaderboard::firstOrCreate(
            [
                'user_id' => $user->id,
                'period' => $currentMonth,
                'is_archived' => false
            ],
            [
                'total_score' => 0,
                'total_duration_seconds' => 0
            ]
        );
    }
    
})->monthlyOn(1, '00:00');