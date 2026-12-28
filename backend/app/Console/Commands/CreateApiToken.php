<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class CreateApiToken extends Command
{
    protected $signature = 'api:token {user=student : A seeded role (student, instructor, admin) or an email}';

    protected $description = 'Create a bearer token for testing the API from /docs (local only)';

    public function handle(): int
    {
        if (! app()->environment('local', 'testing')) {
            $this->error('This command only runs in the local environment.');

            return self::FAILURE;
        }

        $email = $this->argument('user');

        if (! str_contains($email, '@')) {
            $email = strtolower($email).'@example.com';
        }

        $user = User::where('email', $email)->first();

        if (! $user) {
            $this->error("No user with email {$email}. Run: php artisan db:seed");

            return self::FAILURE;
        }

        $this->line($user->createToken('docs', ['*'], now()->addDay())->plainTextToken);

        return self::SUCCESS;
    }
}
