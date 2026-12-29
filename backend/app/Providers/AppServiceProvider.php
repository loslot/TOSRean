<?php

namespace App\Providers;

use App\Features\AiTutor\Services\AiClient;
use App\Features\AiTutor\Services\GeminiClient;
use App\Features\Courses\Policies\CoursePolicy;
use App\Features\Quiz\Policies\QuizPolicy;
use App\Features\Users\Policies\UserPolicy;
use App\Models\Course;
use App\Models\Quiz;
use App\Models\User;
use Dedoc\Scramble\Scramble;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use SocialiteProviders\Keycloak\KeycloakExtendSocialite;
use SocialiteProviders\Manager\SocialiteWasCalled;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(AiClient::class, GeminiClient::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::policy(Course::class, CoursePolicy::class);
        Gate::policy(Quiz::class, QuizPolicy::class);
        Gate::policy(User::class, UserPolicy::class);

        Event::listen(SocialiteWasCalled::class, [KeycloakExtendSocialite::class, 'handle']);

        Scramble::configure()->expose(ui: '/docs', document: '/docs/openapi.json');

        RateLimiter::for('ai', fn (Request $request) => Limit::perMinute(6)->by('ai:'.$request->user()?->id));
    }
}
