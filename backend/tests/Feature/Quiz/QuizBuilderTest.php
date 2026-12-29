<?php

namespace Tests\Feature\Quiz;

use App\Enums\CourseStatus;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class QuizBuilderTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/api/v1/instructor';

    private const QUIZ = ['title' => 'Final quiz', 'instructions' => null, 'pass_score' => 60, 'max_attempts' => null];

    private User $instructor;

    private Course $course;

    protected function setUp(): void
    {
        parent::setUp();

        $this->instructor = User::factory()->create(['role' => UserRole::INSTRUCTOR]);
        $category = Category::create(['name_km' => 'គេហទំព័រ', 'name_en' => 'Web', 'slug' => 'web']);
        $this->course = new Course(['title' => 'HTML', 'category_id' => $category->id, 'short_description' => 'Start', 'level' => 'BEGINNER', 'language' => 'km']);
        $this->course->forceFill(['instructor_id' => $this->instructor->id, 'slug' => 'html', 'status' => CourseStatus::DRAFT])->save();
        $this->actingAs($this->instructor);
    }

    private static function question(int $options = 3, array $correct = [0]): array
    {
        return [
            'question_text' => 'What is HTML?',
            'explanation' => 'It describes a page.',
            'options' => array_map(fn ($i) => ['option_text' => "Option $i", 'is_correct' => in_array($i, $correct, true)], $options ? range(0, $options - 1) : []),
        ];
    }

    private function quiz(): Quiz
    {
        return Quiz::create(['course_id' => $this->course->id, ...self::QUIZ]);
    }

    private function questionId(Quiz $quiz): int
    {
        return $this->postJson(self::URL."/quizzes/{$quiz->id}/questions", self::question())->assertCreated()->json('data.questions.0.id');
    }

    public function test_put_creates_the_quiz_then_updates_it(): void
    {
        $url = self::URL."/courses/{$this->course->id}/quiz";

        $this->putJson($url, self::QUIZ)->assertCreated()->assertJsonPath('data.questions', []);
        $this->putJson($url, [...self::QUIZ, 'pass_score' => 80, 'max_attempts' => 3])->assertOk()->assertJsonPath('data.pass_score', 80);

        $this->assertSame(3, Quiz::sole()->max_attempts);
    }

    public function test_quiz_input_is_checked(): void
    {
        $this->putJson(self::URL."/courses/{$this->course->id}/quiz", ['pass_score' => 101, 'max_attempts' => 0])
            ->assertJsonValidationErrors(['title', 'pass_score', 'max_attempts']);
    }

    public function test_questions_are_added_in_order_changed_and_deleted(): void
    {
        $quiz = $this->quiz();
        $id = $this->questionId($quiz);
        $this->postJson(self::URL."/quizzes/{$quiz->id}/questions", self::question(6, [5]))
            ->assertCreated()
            ->assertJsonPath('data.questions.1.position', 2)
            ->assertJsonPath('data.questions.1.options.5.is_correct', true);

        $this->putJson(self::URL."/questions/$id", [...self::question(2, [1]), 'question_text' => 'New text'])
            ->assertOk()
            ->assertJsonPath('data.questions.0.question_text', 'New text')
            ->assertJsonCount(2, 'data.questions.0.options')
            ->assertJsonPath('data.questions.0.options.1.is_correct', true);

        $this->deleteJson(self::URL."/questions/$id")->assertOk()->assertJsonCount(1, 'data.questions');
        $this->assertDatabaseCount('quiz_options', 6);
    }

    public static function badQuestions(): array
    {
        return ['1 option' => [1, [0]], '7 options' => [7, [0]], 'no correct' => [3, []], '2 correct' => [3, [0, 1]]];
    }

    #[DataProvider('badQuestions')]
    public function test_question_needs_2_to_6_options_and_exactly_1_correct(int $options, array $correct): void
    {
        $this->postJson(self::URL."/quizzes/{$this->quiz()->id}/questions", self::question($options, $correct))
            ->assertJsonValidationErrors('options');
        $this->assertDatabaseEmpty('quiz_questions');
    }

    public function test_quiz_that_was_taken_cannot_be_deleted_or_get_other_questions(): void
    {
        $quiz = $this->quiz();
        $id = $this->questionId($quiz);
        $enrollment = Enrollment::create(['user_id' => User::factory()->create()->id, 'course_id' => $this->course->id]);
        QuizAttempt::create(['quiz_id' => $quiz->id, 'enrollment_id' => $enrollment->id]);

        foreach ([
            $this->deleteJson(self::URL."/courses/{$this->course->id}/quiz"),
            $this->postJson(self::URL."/quizzes/{$quiz->id}/questions", self::question()),
            $this->putJson(self::URL."/questions/$id", self::question(2)),
            $this->deleteJson(self::URL."/questions/$id"),
        ] as $response) {
            $response->assertConflict()->assertJsonPath('code', 'QUIZ_TAKEN');
        }

        $this->assertDatabaseCount('quiz_options', 3);
    }

    public function test_untaken_quiz_is_deleted_with_its_questions(): void
    {
        $this->questionId($this->quiz());

        $this->deleteJson(self::URL."/courses/{$this->course->id}/quiz")->assertOk();
        $this->assertDatabaseEmpty('quizzes');
        $this->assertDatabaseEmpty('quiz_options');
        $this->deleteJson(self::URL."/courses/{$this->course->id}/quiz")->assertNotFound();
    }

    public function test_only_the_course_owner_can_build(): void
    {
        $quiz = $this->quiz();
        $id = $this->questionId($quiz);

        foreach ([UserRole::INSTRUCTOR, UserRole::STUDENT] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role]));
            $this->putJson(self::URL."/courses/{$this->course->id}/quiz", self::QUIZ)->assertForbidden();
            $this->deleteJson(self::URL."/courses/{$this->course->id}/quiz")->assertForbidden();
            $this->postJson(self::URL."/quizzes/{$quiz->id}/questions", self::question())->assertForbidden();
            $this->putJson(self::URL."/questions/$id", self::question())->assertForbidden();
            $this->deleteJson(self::URL."/questions/$id")->assertForbidden();
        }
    }
}
