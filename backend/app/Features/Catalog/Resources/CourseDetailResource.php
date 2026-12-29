<?php

namespace App\Features\Catalog\Resources;

use Illuminate\Http\Request;

/** Public: lesson titles only, never the content, challenges or quiz. */
class CourseDetailResource extends CourseCardResource
{
    public function toArray(Request $request): array
    {
        return [
            ...parent::toArray($request),
            'description' => $this->description,
            'instructor' => $this->instructor->only(['id', 'full_name', 'bio']),
            'sections' => $this->sections->map(fn ($section) => [
                ...$section->only(['id', 'title']),
                'lessons' => $section->lessons->map->only(['id', 'title', 'type', 'duration_minutes', 'is_preview']),
            ]),
        ];
    }
}
