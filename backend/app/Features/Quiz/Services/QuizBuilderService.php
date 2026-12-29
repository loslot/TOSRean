<?php

namespace App\Features\Quiz\Services;

use App\Exceptions\ApiException;
use App\Models\Course;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use Illuminate\Support\Facades\DB;

class QuizBuilderService
{
    /** A course has one quiz: the first save creates it. */
    public function save(Course $course, array $data): Quiz
    {
        return Quiz::updateOrCreate(['course_id' => $course->id], $data);
    }

    public function delete(Quiz $quiz): void
    {
        $this->changeUntaken($quiz, fn (Quiz $quiz) => $quiz->delete());
    }

    public function addQuestion(Quiz $quiz, array $data): Quiz
    {
        return $this->changeUntaken($quiz, function (Quiz $quiz) use ($data) {
            $question = $quiz->questions()->create([
                'question_text' => $data['question_text'],
                'explanation' => $data['explanation'] ?? null,
                'position' => (int) $quiz->questions()->max('position') + 1,
            ]);
            $this->saveOptions($question, $data['options']);
        });
    }

    public function updateQuestion(QuizQuestion $question, array $data): Quiz
    {
        return $this->changeUntaken($question->quiz, function () use ($question, $data) {
            $question->update([
                'question_text' => $data['question_text'],
                'explanation' => $data['explanation'] ?? null,
            ]);
            // Nobody has answered yet, so the old options can be replaced.
            $question->options()->delete();
            $this->saveOptions($question, $data['options']);
        });
    }

    public function deleteQuestion(QuizQuestion $question): Quiz
    {
        return $this->changeUntaken($question->quiz, fn () => $question->delete());
    }

    private function saveOptions(QuizQuestion $question, array $options): void
    {
        foreach ($options as $index => $option) {
            $question->options()->create([
                'option_text' => $option['option_text'],
                'is_correct' => $option['is_correct'],
                'position' => $index + 1,
            ]);
        }
    }

    /** Locks the quiz, so a student cannot start it during the change. */
    private function changeUntaken(Quiz $quiz, callable $callback): Quiz
    {
        return DB::transaction(function () use ($quiz, $callback) {
            $locked = Quiz::lockForUpdate()->findOrFail($quiz->id);

            if ($locked->attempts()->exists()) {
                throw new ApiException(409, 'QUIZ_TAKEN', 'Students already took this quiz, so it cannot be changed.');
            }

            $callback($locked);

            return $locked;
        });
    }
}
