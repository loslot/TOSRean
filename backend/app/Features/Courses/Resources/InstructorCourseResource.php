<?php

namespace App\Features\Courses\Resources;

use App\Models\CodeChallenge;
use App\Models\CourseSection;
use App\Models\Lesson;
use App\Models\Quiz;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

/** For the course owner and admins only: it includes solutions and correct quiz answers. */
class InstructorCourseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'short_description' => $this->short_description,
            'description' => $this->description,
            'thumbnail_url' => $this->thumbnailUrl(),
            'level' => $this->level,
            'language' => $this->language,
            'status' => $this->status,
            'rejection_reason' => $this->rejection_reason,
            'published_at' => $this->published_at,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'category' => $this->whenLoaded('category', fn () => $this->category->only(['id', 'name_km', 'name_en'])),
            'instructor' => $this->whenLoaded('instructor', fn () => $this->instructor->only(['id', 'full_name'])),
            'students_count' => $this->whenCounted('enrollments'),
            'lessons_count' => $this->whenCounted('lessons'),
            'sections' => $this->whenLoaded('sections', fn () => $this->sections->map($this->section(...))),
            'quiz' => $this->whenLoaded('quiz', fn () => $this->quiz ? $this->quiz($this->quiz) : null),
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

    private function section(CourseSection $section): array
    {
        return [
            ...$section->only(['id', 'title', 'position']),
            'lessons' => $section->lessons->map($this->lesson(...)),
        ];
    }

    private function lesson(Lesson $lesson): array
    {
        return [
            ...$lesson->only(['id', 'title', 'type', 'video_url', 'content', 'duration_minutes', 'is_preview', 'position']),
            'challenge' => $lesson->challenge ? $this->challenge($lesson->challenge) : null,
        ];
    }

    private function challenge(CodeChallenge $challenge): array
    {
        return [
            ...$challenge->only(['id', 'language', 'starter_code', 'solution_code']),
            'tests' => $challenge->tests->map->only(['id', 'name', 'code', 'position']),
        ];
    }

    private function quiz(Quiz $quiz): array
    {
        return [
            ...$quiz->only(['id', 'title', 'instructions', 'pass_score', 'max_attempts']),
            'questions' => $quiz->questions->map(fn ($question) => [
                ...$question->only(['id', 'question_text', 'explanation', 'position']),
                'options' => $question->options->map->only(['id', 'option_text', 'is_correct', 'position']),
            ]),
        ];
    }
}
