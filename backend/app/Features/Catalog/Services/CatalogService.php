<?php

namespace App\Features\Catalog\Services;

use App\Enums\CourseStatus;
use App\Models\Course;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

/** Guests read this, so it only ever returns published courses. */
class CatalogService
{
    public const PER_PAGE = 12;

    /** @param array{q?: ?string, category?: ?string, level?: ?string, language?: ?string, sort?: ?string} $filters */
    public function list(array $filters): LengthAwarePaginator
    {
        return $this->published()
            ->when($filters['q'] ?? null, function (Builder $query, string $q) {
                $text = '%'.addcslashes($q, '%_\\').'%';
                $query->where(fn (Builder $query) => $query->whereLike('title', $text)->orWhereLike('short_description', $text));
            })
            ->when($filters['category'] ?? null, function (Builder $query, string $slug) {
                $query->whereHas('category', fn (Builder $category) => $category->where('slug', $slug));
            })
            ->when($filters['level'] ?? null, fn (Builder $query, string $level) => $query->where('level', $level))
            ->when($filters['language'] ?? null, fn (Builder $query, string $language) => $query->where('language', $language))
            ->when(($filters['sort'] ?? null) === 'popular', fn (Builder $query) => $query->orderByDesc('enrollments_count'))
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(self::PER_PAGE);
    }

    public function find(string $slug): Course
    {
        return $this->published()
            ->where('slug', $slug)
            ->with([
                'sections',
                // The lesson content is for enrolled students, so it is not even loaded.
                'sections.lessons' => fn ($query) => $query->select(['id', 'section_id', 'title', 'type', 'duration_minutes', 'is_preview', 'position']),
            ])
            ->firstOrFail();
    }

    private function published(): Builder
    {
        return Course::query()
            ->where('status', CourseStatus::PUBLISHED)
            ->with(['category', 'instructor'])
            ->withCount(['enrollments', 'lessons']);
    }
}
