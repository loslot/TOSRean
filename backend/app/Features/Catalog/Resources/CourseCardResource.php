<?php

namespace App\Features\Catalog\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

/** Public: guests see this. */
class CourseCardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'short_description' => $this->short_description,
            'thumbnail_url' => $this->thumbnailUrl(),
            'level' => $this->level,
            'language' => $this->language,
            'category' => new CategoryResource($this->category),
            'instructor' => $this->instructor->only(['id', 'full_name']),
            'lessons_count' => $this->lessons_count,
            'students_count' => $this->enrollments_count,
        ];
    }

    private function thumbnailUrl(): ?string
    {
        if (! $this->thumbnail_path) {
            return null;
        }

        $disk = config('filesystems.uploads');

        return $disk === 'public'
            ? asset('storage/'.$this->thumbnail_path)
            : Storage::disk($disk)->url($this->thumbnail_path);
    }
}
