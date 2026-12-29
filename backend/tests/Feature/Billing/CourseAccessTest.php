<?php

namespace Tests\Feature\Billing;

use App\Enums\CourseLevel;
use App\Features\Billing\Services\PlanService;
use Tests\TestCase;

class CourseAccessTest extends TestCase
{
    public function test_only_beginner_courses_are_free(): void
    {
        $free = new PlanService;
        $plus = new class extends PlanService
        {
            public function hasPlus(int $userId): bool
            {
                return true;
            }
        };

        $this->assertTrue($free->canTakeCourse(1, CourseLevel::BEGINNER));
        $this->assertFalse($free->canTakeCourse(1, CourseLevel::INTERMEDIATE));
        $this->assertFalse($free->canTakeCourse(1, CourseLevel::ADVANCED));
        $this->assertTrue($plus->canTakeCourse(1, CourseLevel::INTERMEDIATE));
        $this->assertTrue($plus->canTakeCourse(1, CourseLevel::ADVANCED));
    }
}
