<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\UserGroup;

// class DatabaseSeeder extends Seeder
// {
//     /**
//      * Seed the application's database.
//      */
//     public function run(): void
//     {
//         User::updateOrCreate(
//             ['email' => 'admin@wavetek.co.id'],
//             [
//                 'name' => 'Administrator Wavetek',
//                 'password' => Hash::make('password'),
//                 'email_verified_at' => now(),
//             ],
//         );

//         User::updateOrCreate(
//             ['email' => 'test@example.com'],
//             [
//                 'name' => 'Test Admin',
//                 'password' => Hash::make('password'),
//                 'email_verified_at' => now(),
//             ],
//         );
//     }
// }

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Buat User Groups wajib (id 1 & 2 sesuai acuan PermissionSeeder)
        $superAdminGroup = UserGroup::firstOrCreate(
            ['id' => 1],
            [
                'name' => 'Super Admin',
                'description' => 'Akses penuh ke seluruh fitur dan pengaturan sistem.',
            ]
        );

        UserGroup::firstOrCreate(
            ['id' => 2],
            [
                'name' => 'Admin',
                'description' => 'Akses pengelolaan konten website tanpa manajemen user.',
            ]
        );

        // 2. Buat akun Super Admin default (login menggunakan username: admin)
        User::firstOrCreate(
            ['username' => 'admin'],
            [
                'name' => 'Super Admin',
                'password' => 'password123', // otomatis di-hash oleh cast 'hashed' di model User
                'group_id' => $superAdminGroup->id,
                'is_active' => true,
            ]
        );

        // 3. Jalankan seeder permission & menu sidebar
        $this->call([
            PermissionSeeder::class,
            MenuSeeder::class,
        ]);
    }
}