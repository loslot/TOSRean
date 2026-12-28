<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Local test accounts (password: "password") and course categories.
     */
    public function run(): void
    {
        foreach (UserRole::cases() as $role) {
            $email = strtolower($role->value).'@example.com';

            if (! User::where('email', $email)->exists()) {
                User::factory()->create([
                    'full_name' => 'Test '.ucfirst(strtolower($role->value)),
                    'email' => $email,
                    'role' => $role,
                ]);
            }
        }

        $categories = [
            ['web', 'គេហទំព័រ', 'Web'],
            ['javascript', 'JavaScript', 'JavaScript'],
            ['python', 'Python', 'Python'],
        ];

        foreach ($categories as $index => [$slug, $nameKm, $nameEn]) {
            Category::firstOrCreate(['slug' => $slug], [
                'name_km' => $nameKm,
                'name_en' => $nameEn,
                'sort_order' => $index + 1,
            ]);
        }
    }
}
