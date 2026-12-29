<?php

namespace App\Features\Lessons\Services;

use App\Exceptions\ApiException;
use Carbon\CarbonInterval;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

/**
 * The only class that talks to YouTube.
 * Without YOUTUBE_API_KEY it uses oEmbed, which needs no key but does not know the length of a video.
 */
class YouTubeService
{
    private const API_URL = 'https://www.googleapis.com/youtube/v3/videos';

    private const OEMBED_URL = 'https://www.youtube.com/oembed';

    private const TIMEOUT_SECONDS = 10;

    /** The video ID of a YouTube link, or null. Same rule as youtubeId() in the frontend. */
    public static function videoId(string $link): ?string
    {
        $url = parse_url(trim($link));

        if (! is_array($url) || ! in_array(strtolower($url['scheme'] ?? ''), ['http', 'https'], true)) {
            return null;
        }

        $path = $url['path'] ?? '';
        parse_str($url['query'] ?? '', $query);

        $id = match (preg_replace('/^(www|m)\./', '', strtolower($url['host'] ?? ''))) {
            'youtu.be' => substr($path, 1),
            'youtube.com' => $query['v'] ?? (preg_match('#^/(?:embed|shorts)/([^/]+)#', $path, $match) ? $match[1] : null),
            default => null,
        };

        return is_string($id) && preg_match('/^[\w-]{11}$/D', $id) ? $id : null;
    }

    /** @return array{video_id: string, title: string, channel: string, thumbnail_url: ?string, duration_minutes: ?int, can_embed: bool} */
    public function video(string $id): array
    {
        $key = config('services.youtube.key');

        return $key ? $this->fromApi($id, $key) : $this->fromOembed($id);
    }

    private function fromApi(string $id, string $key): array
    {
        $response = $this->get(self::API_URL, ['part' => 'snippet,contentDetails,status', 'id' => $id, 'key' => $key]);

        if ($response->failed()) {
            throw $this->unavailable();
        }

        $video = $response->json('items.0') ?? throw $this->notFound();
        // A live stream has the length 0.
        $seconds = (int) CarbonInterval::make($video['contentDetails']['duration'] ?? 'PT0S')?->totalSeconds;

        return [
            'video_id' => $id,
            'title' => $video['snippet']['title'],
            'channel' => $video['snippet']['channelTitle'],
            'thumbnail_url' => $video['snippet']['thumbnails']['medium']['url'] ?? null,
            'duration_minutes' => $seconds > 0 ? (int) ceil($seconds / 60) : null,
            'can_embed' => (bool) ($video['status']['embeddable'] ?? false),
        ];
    }

    private function fromOembed(string $id): array
    {
        $response = $this->get(self::OEMBED_URL, ['url' => "https://www.youtube.com/watch?v=$id", 'format' => 'json']);

        if (in_array($response->status(), [401, 403], true)) {
            throw new ApiException(422, 'VIDEO_NOT_EMBEDDABLE', 'This video is private or cannot be shown on other websites.');
        }

        if (in_array($response->status(), [400, 404], true)) {
            throw $this->notFound();
        }

        if ($response->failed()) {
            throw $this->unavailable();
        }

        return [
            'video_id' => $id,
            'title' => $response->json('title'),
            'channel' => $response->json('author_name'),
            'thumbnail_url' => $response->json('thumbnail_url'),
            'duration_minutes' => null,
            'can_embed' => true,
        ];
    }

    private function get(string $url, array $query): Response
    {
        try {
            return Http::timeout(self::TIMEOUT_SECONDS)->get($url, $query);
        } catch (ConnectionException) {
            throw $this->unavailable();
        }
    }

    private function notFound(): ApiException
    {
        return new ApiException(422, 'VIDEO_NOT_FOUND', 'YouTube does not have this video.');
    }

    private function unavailable(): ApiException
    {
        return new ApiException(503, 'YOUTUBE_UNAVAILABLE', 'YouTube did not answer. Try again later.');
    }
}
