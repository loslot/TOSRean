<?php

namespace App\Features\AiTutor\Services;

use App\Enums\AiMessageType;
use App\Enums\CourseStatus;
use App\Enums\UserRole;
use App\Exceptions\ApiException;
use App\Features\Billing\Services\PlanService;
use App\Features\Quiz\Services\QuizLockService;
use App\Models\AiMessage;
use App\Models\ChallengeSubmission;
use App\Models\CodeChallenge;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class AiTutorService
{
    /** The daily limit restarts at midnight in Phnom Penh. */
    private const TIMEZONE = 'Asia/Phnom_Penh';

    private const PER_PAGE = 12;

    public function __construct(
        private readonly AiClient $client,
        private readonly PromptBuilder $prompts,
        private readonly PlanService $plans,
        private readonly QuizLockService $quizLock,
    ) {}

    /** @return array{used_today: int, daily_limit: int, locked_by_quiz: bool} */
    public function usage(User $user): array
    {
        return [...$this->counts($user), 'locked_by_quiz' => $this->quizLock->isLocked($user->id)];
    }

    /** @param array{question: string, code?: ?string, language?: ?string, lesson_id?: ?int, challenge_id?: ?int} $data */
    public function ask(User $user, array $data): array
    {
        $lesson = match (true) {
            isset($data['challenge_id']) => $this->challengeLesson($user, $data['challenge_id']),
            isset($data['lesson_id']) => $this->lesson($user, $data['lesson_id']),
            default => null,
        };

        return $this->answer($user, AiMessageType::ASK, $lesson, $data);
    }

    /** @param array{challenge_id: int, code: ?string, error?: ?string} $data */
    public function hint(User $user, array $data): array
    {
        return $this->answer($user, AiMessageType::HINT, $this->challengeLesson($user, $data['challenge_id']), $data);
    }

    /** @param array{challenge_id: int, code: string, error?: ?string} $data */
    public function fix(User $user, array $data): array
    {
        $lesson = $this->challengeLesson($user, $data['challenge_id']);

        if ($this->hintsUsed($user, $lesson->challenge) === 0 || ! $this->hasSubmission($user, $lesson->challenge, passed: false)) {
            throw new ApiException(409, 'AI_FIX_LOCKED', 'Use 1 hint and check your code once before you ask for a fix.');
        }

        return $this->answer($user, AiMessageType::FIX, $lesson, $data);
    }

    /** @param array{challenge_id: int, code: string} $data */
    public function feedback(User $user, array $data): array
    {
        $lesson = $this->challengeLesson($user, $data['challenge_id']);

        if (! $this->hasSubmission($user, $lesson->challenge, passed: true)) {
            throw new ApiException(409, 'AI_FEEDBACK_LOCKED', 'Pass all tests before you ask for feedback.');
        }

        return $this->answer($user, AiMessageType::FEEDBACK, $lesson, $data);
    }

    /** @param array{lesson_id?: ?int, challenge_id?: ?int} $filters */
    public function messages(User $user, array $filters): LengthAwarePaginator
    {
        return AiMessage::query()
            ->where('user_id', $user->id)
            ->whereNotNull('answer')
            ->when($filters['lesson_id'] ?? null, fn ($query, $id) => $query->where('lesson_id', $id))
            ->when($filters['challenge_id'] ?? null, fn ($query, $id) => $query->where('challenge_id', $id))
            ->latest('created_at')
            ->latest('id')
            ->paginate(self::PER_PAGE);
    }

    private function answer(User $user, AiMessageType $type, ?Lesson $lesson, array $student): array
    {
        if (! $user->is_adult_confirmed) {
            throw new ApiException(403, 'AI_ADULT_ONLY', 'Confirm that you are 18 or older to use the AI tutor.');
        }

        // One question at a time, so parallel requests cannot pass the daily limit.
        $lock = Cache::lock("ai-tutor:{$user->id}", 30);

        if (! $lock->get()) {
            throw new ApiException(409, 'AI_BUSY', 'Wait for the last answer first.');
        }

        try {
            return $this->answerLocked($user, $type, $lesson, $student);
        } finally {
            $lock->release();
        }
    }

    private function answerLocked(User $user, AiMessageType $type, ?Lesson $lesson, array $student): array
    {
        if ($this->quizLock->isLocked($user->id)) {
            throw new ApiException(409, 'AI_LOCKED', 'The AI tutor is locked during a quiz.');
        }

        $counts = $this->counts($user);

        if ($counts['used_today'] >= $counts['daily_limit']) {
            throw new ApiException(429, 'AI_LIMIT', 'You used all AI answers for today.');
        }

        $hintLevel = $type === AiMessageType::HINT
            ? min(3, $this->hintsUsed($user, $lesson->challenge) + 1)
            : null;

        // Saved first: a failed request stays without an answer and does not count.
        $message = AiMessage::create([
            'user_id' => $user->id,
            'lesson_id' => $lesson?->id,
            'challenge_id' => $lesson?->challenge?->id,
            'type' => $type,
            'hint_level' => $hintLevel,
            'question' => $student['question'] ?? null,
            'code' => $student['code'] ?? null,
        ]);

        $isFix = $type === AiMessageType::FIX;

        try {
            $reply = $this->client->generate(
                $this->prompts->instruction($type, $user->locale, $hintLevel),
                $this->prompts->input($lesson, $student),
                $isFix ? PromptBuilder::FIX_SCHEMA : null,
            );
            $answer = $isFix ? $this->checkFix($reply->text) : $reply->text;
        } catch (AiUnavailableException $e) {
            Log::warning('AI tutor: '.$e->getMessage(), ['ai_message_id' => $message->id]);

            throw new ApiException(503, 'AI_UNAVAILABLE', 'The AI tutor did not answer. Try again. Your daily limit was not used.');
        }

        $message->update([
            'answer' => $answer,
            'input_tokens' => $reply->inputTokens,
            'output_tokens' => $reply->outputTokens,
        ]);

        return ['message' => $message, ...$this->counts($user)];
    }

    /** Returns clean JSON, or fails when Gemini did not follow the format. */
    private function checkFix(string $text): string
    {
        $fix = json_decode($text, true);
        $code = $fix['fixed_code'] ?? null;
        $changes = $fix['changes'] ?? null;

        if (! is_string($code) || trim($code) === '' || ! is_array($changes)) {
            throw new AiUnavailableException('The fix was not valid JSON.');
        }

        $changes = array_slice(array_values(array_filter($changes, fn ($change) => is_string($change) && trim($change) !== '')), 0, 3);

        if ($changes === []) {
            throw new AiUnavailableException('The fix has no list of changes.');
        }

        return json_encode(['fixed_code' => $code, 'changes' => $changes], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    }

    /** @return array{used_today: int, daily_limit: int} */
    private function counts(User $user): array
    {
        $midnight = now(self::TIMEZONE)->startOfDay()->setTimezone(config('app.timezone'));

        return [
            'used_today' => AiMessage::where('user_id', $user->id)
                ->whereNotNull('answer')
                ->where('created_at', '>=', $midnight)
                ->count(),
            'daily_limit' => $this->plans->dailyAiLimit($user->id),
        ];
    }

    private function hintsUsed(User $user, CodeChallenge $challenge): int
    {
        return AiMessage::where('user_id', $user->id)
            ->where('challenge_id', $challenge->id)
            ->where('type', AiMessageType::HINT)
            ->whereNotNull('answer')
            ->count();
    }

    private function hasSubmission(User $user, CodeChallenge $challenge, bool $passed): bool
    {
        return ChallengeSubmission::where('challenge_id', $challenge->id)
            ->where('is_passed', $passed)
            ->whereHas('enrollment', fn ($query) => $query->where('user_id', $user->id))
            ->exists();
    }

    private function challengeLesson(User $user, int $challengeId): Lesson
    {
        return $this->lesson($user, CodeChallenge::findOrFail($challengeId)->lesson_id);
    }

    /** The answer can describe the lesson, so the user must be allowed to open it. */
    private function lesson(User $user, int $lessonId): Lesson
    {
        $lesson = Lesson::with(['section', 'challenge.tests'])->findOrFail($lessonId);
        $course = $lesson->section->course;

        // A deleted course has no students, so nobody needs AI in it.
        abort_if($course === null, 404);

        $allowed = $user->role === UserRole::ADMIN
            || $course->instructor_id === $user->id
            || ($lesson->is_preview && $course->status === CourseStatus::PUBLISHED)
            || Enrollment::where('user_id', $user->id)->where('course_id', $course->id)->exists();

        abort_unless($allowed, 403, 'Join this course to use the AI tutor here.');

        return $lesson;
    }
}
