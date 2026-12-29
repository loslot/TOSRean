<?php

namespace Tests\Feature\Lessons;

use App\Enums\UserRole;
use App\Features\Lessons\Services\YouTubeService;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class YouTubeTest extends TestCase
{
    use RefreshDatabase;

    private const ID = 'W6NZfCO5SIk';

    protected function setUp(): void
    {
        parent::setUp();

        Http::preventStrayRequests();
        config(['services.youtube.key' => 'secret']);
        $this->actingAs(User::factory()->create(['role' => UserRole::INSTRUCTOR]));
    }

    private function check(string $url = 'https://youtu.be/'.self::ID)
    {
        return $this->getJson('/api/v1/instructor/youtube/video?'.http_build_query(['url' => $url]));
    }

    private static function item(string $duration = 'PT1H2M3S', bool $embeddable = true): array
    {
        return ['items' => [[
            'snippet' => ['title' => 'JavaScript', 'channelTitle' => 'Mosh', 'thumbnails' => ['medium' => ['url' => 'https://i.ytimg.com/x.jpg']]],
            'contentDetails' => ['duration' => $duration],
            'status' => ['embeddable' => $embeddable],
        ]]];
    }

    public function test_only_real_youtube_links_have_a_video_id(): void
    {
        foreach ([
            'https://www.youtube.com/watch?v='.self::ID, 'https://m.youtube.com/watch?t=5&v='.self::ID, 'http://youtube.com/embed/'.self::ID,
            'https://www.youtube.com/shorts/'.self::ID.'?feature=share', 'https://youtu.be/'.self::ID.'?si=abc',
        ] as $link) {
            $this->assertSame(self::ID, YouTubeService::videoId($link), $link);
        }

        foreach ([
            '', 'hello', self::ID, 'javascript://youtube.com/watch?v='.self::ID, 'https://youtube.com.evil.com/watch?v='.self::ID,
            'https://evil.com/?u=youtube.com/watch?v='.self::ID, 'https://youtu.be/short', 'https://youtube.com/watch?v[]='.self::ID,
            'https://www.youtube.com/@mosh',
        ] as $link) {
            $this->assertNull(YouTubeService::videoId($link), $link);
        }
    }

    public function test_the_api_gives_the_details(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(self::item())]);

        $this->check()->assertOk()->assertExactJson(['data' => [
            'video_id' => self::ID, 'title' => 'JavaScript', 'channel' => 'Mosh', 'thumbnail_url' => 'https://i.ytimg.com/x.jpg',
            'duration_minutes' => 63, 'can_embed' => true,
        ]]);
    }

    public function test_live_streams_and_blocked_videos(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(self::item('P0D', false))]);

        $this->check()->assertOk()->assertJsonPath('data.duration_minutes', null)->assertJsonPath('data.can_embed', false);
    }

    public function test_it_works_without_a_key(): void
    {
        config(['services.youtube.key' => null]);
        Http::fake(['www.youtube.com/oembed*' => Http::sequence()
            ->push(['title' => 'JavaScript', 'author_name' => 'Mosh', 'thumbnail_url' => 'https://i.ytimg.com/x.jpg'])
            ->push('Unauthorized', 401)
            ->push('Not Found', 404)
            ->push('', 500)]);

        $this->check()->assertOk()->assertJsonPath('data.title', 'JavaScript')->assertJsonPath('data.duration_minutes', null);
        $this->check()->assertUnprocessable()->assertJsonPath('code', 'VIDEO_NOT_EMBEDDABLE');
        $this->check()->assertUnprocessable()->assertJsonPath('code', 'VIDEO_NOT_FOUND');
        $this->check()->assertStatus(503)->assertJsonPath('code', 'YOUTUBE_UNAVAILABLE');
    }

    public function test_unknown_video_and_failure_never_show_the_key(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::sequence()->push(['items' => []])->push(['error' => 'bad key secret'], 403)]);

        $this->check()->assertUnprocessable()->assertJsonPath('code', 'VIDEO_NOT_FOUND');
        $this->assertStringNotContainsString('secret', $this->check()->assertStatus(503)->getContent());
    }

    public function test_other_links_never_reach_youtube_and_students_are_refused(): void
    {
        Http::fake();
        $this->check('https://evil.com/watch?v='.self::ID)->assertUnprocessable()->assertJsonValidationErrors('url');
        $this->actingAs(User::factory()->create());
        $this->check()->assertForbidden();
        Http::assertNothingSent();
    }
}
