<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log; // Import Log facade

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Check if the admin user already exists to avoid creating duplicates
        $adminUser = User::where('email', 'admin@gmail.com')->first();

        if (!$adminUser) {
            // Create the admin user if they don't exist
            User::create([
                'name' => 'Admin',
                'email' => 'admin@gmail.com',
                'password' => Hash::make('admin'), // Ang password ay 'admin'
                'role' => 'admin',
                'status' => 'approved', // Awtomatikong i-approve ang admin
            ]);

            Log::info('Admin user created successfully.'); // Log the creation of the admin user
        } else {
            Log::info('Admin user already exists.'); // Log if the admin user already exists
        }
    }
}