<?php

namespace App\Features\Lessons\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** The resource is the array of YouTubeService::video(). */
class YouTubeVideoResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return $this->resource;
    }
}
