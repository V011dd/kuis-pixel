<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Quiz;
use App\Models\QuizSession;
use App\Models\Leaderboard;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class QuizController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Kredensial salah.'], 401);
        }

        // Hapus sisa token usang di database agar tidak terjadi penumpukan konflik auth
        $user->tokens()->delete();
        
        // Buat token baru murni
        $token = $user->createToken('quiz_token')->plainTextToken;

        $today = Carbon::now('Asia/Makassar')->toDateString();
        $mustChooseAvatar = ($user->role === 'user') && ($user->avatar_updated_at !== $today);

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'role' => $user->role,
                'avatar' => $user->avatar,
                'must_choose_avatar' => $mustChooseAvatar
            ],
            'token' => $token
        ]);
    }

    public function updateAvatar(Request $request)
    {
        $request->validate(['avatar' => 'required|string']);
        $user = Auth::user();
        $user->avatar = $request->avatar;
        $user->avatar_updated_at = Carbon::now('Asia/Makassar')->toDateString();
        $user->save();

        return response()->json(['message' => 'Avatar disimpan.', 'avatar' => $user->avatar]);
    }

    public function getDashboardData()
    {
        $user = Auth::user();
        $now = Carbon::now('Asia/Makassar');
        $today = $now->toDateString();
        $currentMonth = $now->format('Y-m');

        $isTimeAllowed = $now->hour >= 8 && $now->hour < 17;
        $hasPlayedToday = QuizSession::where('user_id', $user->id)->where('quiz_date', $today)->exists();

        // Mengurutkan berdasarkan Poin Tertinggi, jika sama dipecah berdasarkan Durasi Terpendek (Tie-Breaker)
        $leaderboard = Leaderboard::with('user:id,name,avatar')
            ->where('period', $currentMonth)
            ->where('is_archived', false)
            ->orderByDesc('total_score')
            ->orderBy('total_duration_seconds')
            ->get();

        // UPDATE F: Ambil rekap data arsip seluruh musim kompetisi bulan-bulan sebelumnya untuk dashboard user
        $archive = Leaderboard::with('user:id,name,avatar')
            ->where('is_archived', true)
            ->orderBy('period', 'desc')
            ->orderByDesc('total_score')
            ->orderBy('total_duration_seconds')
            ->get();

        $history = QuizSession::where('user_id', $user->id)->orderByDesc('quiz_date')->get();

        return response()->json([
            'can_play' => $isTimeAllowed && !$hasPlayedToday,
            'time_reason' => !$isTimeAllowed ? 'Kuis hanya dibuka jam 08:00 - 17:00.' : ($hasPlayedToday ? 'Anda sudah mengambil kuis hari ini.' : 'Ready'),
            'leaderboard' => $leaderboard,
            'archive' => $archive, // <-- Mengirimkan data rekap bulanan ke user
            'history' => $history
        ]);
    }

    public function getAdminDashboard()
    {
        if (Auth::user()->role !== 'admin') {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        return response()->json([
            'total_users' => User::where('role', 'user')->count(),
            'total_quizzes' => Quiz::count(),
            'total_sessions_today' => QuizSession::where('quiz_date', Carbon::today()->toDateString())->count(),
            'all_quizzes' => Quiz::orderByDesc('id')->get()
        ]);
    }

    // UPDATE F: Fungsi baru penyedia data arsip kompetisi bulanan khusus untuk dashboard admin
    public function getAdminArchiveData()
    {
        if (Auth::user()->role !== 'admin') {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $archives = Leaderboard::with('user:id,name,avatar')
            ->where('is_archived', true)
            ->orderBy('period', 'desc')
            ->orderByDesc('total_score')
            ->orderBy('total_duration_seconds')
            ->get();

        return response()->json([
            'archives' => $archives
        ]);
    }

    public function startQuiz()
    {
        $user = Auth::user();
        $now = Carbon::now('Asia/Makassar');
        $today = $now->toDateString();
        
        if ($now->hour < 8 || $now->hour >= 17) {
            return response()->json(['message' => 'Akses dikunci. Di luar jam kuis.'], 403);
        }

        if (QuizSession::where('user_id', $user->id)->where('quiz_date', $today)->exists()) {
            return response()->json(['message' => 'Anda sudah menggunakan kesempatan hari ini.'], 403);
        }

        $questions = Quiz::where('available_at', $today)->inRandomOrder()->take(10)->get();

        if ($questions->isEmpty()) {
            return response()->json(['message' => 'Belum ada bank soal yang dijadwalkan aktif untuk hari ini.'], 404);
        }

        $session = QuizSession::create([
            'user_id' => $user->id,
            'quiz_date' => $today,
            'status' => 'ongoing',
            'correct_answers' => 0,
            'wrong_attempts' => 0,
            'total_duration_seconds' => 0
        ]);

        return response()->json([
            'session_id' => $session->id,
            'questions' => $questions
        ]);
    }

    public function submitAnswer(Request $request)
    {
        $request->validate([
            'session_id' => 'required|exists:quiz_sessions,id',
            'quiz_id' => 'required|exists:quizzes,id',
            'answer' => 'required|string',
            'duration' => 'required|integer'
        ]);

        $session = QuizSession::findOrFail($request->session_id);
        if ($session->status !== 'ongoing') {
            return response()->json(['message' => 'Sesi berakhir.'], 400);
        }

        $quiz = Quiz::findOrFail($request->quiz_id);
        $isCorrect = (trim($quiz->correct_answer) === trim($request->answer));
        
        // Akumulasikan durasi waktu pengerjaan real-time per soal ke dalam sesi kuis
        $session->total_duration_seconds += $request->duration;

        if ($isCorrect) {
            $session->correct_answers += 1;
        } else {
            $session->wrong_attempts += 1;
        }

        // Aturan Gagal Otomatis / Sudden Death jika salah 3 kali beruntun
        if ($session->wrong_attempts >= 3) {
            $session->status = 'failed';
            $session->save();
            $this->updateLeaderboard($session);
            
            return response()->json(['message' => 'Game Over.', 'status' => 'game_over']);
        }

        $session->save();
        return response()->json(['correct' => $isCorrect, 'current_wrong_attempts' => $session->wrong_attempts, 'status' => $session->status]);
    }

    public function finishQuiz($id)
    {
        $session = QuizSession::findOrFail($id);
        if ($session->status === 'ongoing') {
            $session->status = 'completed';
            $session->save();
            
            // Jalankan kalkulasi poin dan penentuan speed bonus ke tabel klasemen utama
            $this->updateLeaderboard($session);
        }
        return response()->json(['message' => 'Kuis selesai.']);
    }

    private function updateLeaderboard($session)
    {
        $currentMonth = Carbon::parse($session->quiz_date)->format('Y-m');
        $leaderboard = Leaderboard::firstOrCreate(
            ['user_id' => $session->user_id, 'period' => $currentMonth, 'is_archived' => false]
        );

        // 1. Hitung Poin Dasar: 1 soal benar = 10 Poin
        $pointsEarned = $session->correct_answers * 10;

        // 2. Logika Sistem Penilaian E: TIE-BREAKER SPEED BONUS
        // Jika user menyelesaikan seluruh rangkaian kuis dengan durasi total singkat (maksimal 60 detik)
        if ($session->total_duration_seconds > 0 && $session->total_duration_seconds <= 60) {
            $pointsEarned += 15; // Berikan poin tambahan +15 PTS
        }

        // Akumulasikan poin baru dan total durasi ke rekam jejak tabel Leaderboard
        $leaderboard->total_score += $pointsEarned;
        $leaderboard->total_duration_seconds += $session->total_duration_seconds;
        $leaderboard->save();
    }

    public function storeQuiz(Request $request)
    {
        if (Auth::user()->role !== 'admin') return response()->json(['message' => 'Forbidden'], 403);

        $request->validate([
            'quiz_id' => 'nullable|integer|exists:quizzes,id',
            'question' => 'required|string',
            'type' => 'required|in:pilihan_ganda,drag_drop,tebak_gambar,sorting',
            'available_at' => 'required|date',
        ]);

        $quiz = $request->quiz_id ? Quiz::find($request->quiz_id) : null;
        $imagePath = $quiz ? $quiz->image_path : null;
        if ($request->hasFile('image_file')) {
            $imagePath = $request->file('image_file')->store('quiz_images', 'public');
        }

        $optionsData = [];
        $correctAnswer = '';

        if ($request->type === 'pilihan_ganda' || $request->type === 'tebak_gambar') {
            $optionsData = array_map('trim', explode(',', $request->raw_options));
            $correctAnswer = $request->correct_answer;
        } 
        elseif ($request->type === 'sorting') {
            $optionsData = array_map('trim', explode(',', $request->raw_options));
            $correctAnswer = implode(',', $optionsData);
        } 
        elseif ($request->type === 'drag_drop') {
            $groups = json_decode($request->drag_groups, true); 
            $all_items = [];
            $all_containers = [];
            $answer_parts = [];

            foreach ($groups as $group) {
                $container = trim($group['container']);
                $items = array_map('trim', explode(',', $group['items']));
                
                $all_containers[] = $container;
                $all_items = array_merge($all_items, $items);
                
                $answer_parts[] = $container . ':' . implode(',', $items);
            }

            $optionsData = [
                'items' => $all_items,
                'containers' => $all_containers
            ];
            $correctAnswer = implode('|', $answer_parts);
        }

        Quiz::updateOrCreate(
            ['id' => $request->quiz_id],
            [
                'question' => $request->question,
                'type' => $request->type,
                'image_path' => $imagePath,
                'options' => $optionsData,
                'correct_answer' => trim($correctAnswer),
                'available_at' => $request->available_at
            ]
        );

        return response()->json(['message' => 'Matrix Soal Berhasil Disimpan!']);
    }

    public function destroyQuiz($id)
    {
        if (Auth::user()->role !== 'admin') return response()->json(['message' => 'Forbidden'], 403);
        $quiz = Quiz::findOrFail($id);
        $quiz->delete();
        return response()->json(['message' => 'Soal berhasil dihapus dari sistem.']);
    }
}