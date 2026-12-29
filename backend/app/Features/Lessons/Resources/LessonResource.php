<?php

namespace App\Features\Lessons\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** For the course owner, and for guests when the lesson is a free preview. */
class LessonResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return $this->resource->only(['id', 'title', 'type', 'video_url', 'content', 'duration_minutes', 'is_preview', 'position']);
    }
}
