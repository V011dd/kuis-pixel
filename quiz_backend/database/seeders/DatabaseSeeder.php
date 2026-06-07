<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'name' => 'Super Admin',
            'email' => 'admin@gmail.com',
            'password' => Hash::make('admin123'),
            'role' => 'admin',
            'avatar' => '💼',
            'avatar_updated_at' => null
        ]);

        User::create([
            'name' => 'Kimi Player',
            'email' => 'player@gmail.com',
            'password' => Hash::make('password123'),
            'role' => 'user',
            'avatar' => '🦊',
            'avatar_updated_at' => null
        ]);
        
        User::create([
    'name' => 'Budi Pratama',
    'email' => 'budi@gmail.com',
    'password' => Hash::make('password123'),
    'role' => 'user',
    'avatar' => '🦁',
    'avatar_updated_at' => null
]);

User::create([
    'name' => 'Andi Pratama',
    'email' => 'andi@gmail.com',
    'password' => Hash::make('password123'),
    'role' => 'user',
    'avatar' => '🦁',
    'avatar_updated_at' => null
]);

        $this->call(QuizSeeder::class);
    }
}