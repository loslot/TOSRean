<?php

namespace Database\Seeders;

use App\Enums\CourseStatus;
use App\Models\Category;
use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Published courses, so the home page and the catalog are not empty during development.
 * Run it by hand: php artisan db:seed --class=CatalogDemoSeeder
 */
class CatalogDemoSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(DatabaseSeeder::class); // The instructor and the categories. Skips what exists.

        $instructor = User::where('email', 'instructor@example.com')->firstOrFail();

        foreach ($this->courses() as $index => [$slug, $category, $title, $short, $description, $level, $language, $sections]) {
            if (Course::withTrashed()->where('slug', $slug)->exists()) {
                continue;
            }

            DB::transaction(function () use ($instructor, $index, $slug, $category, $title, $short, $description, $level, $language, $sections) {
                $course = new Course;
                $course->forceFill([
                    'instructor_id' => $instructor->id,
                    'category_id' => Category::where('slug', $category)->firstOrFail()->id,
                    'title' => $title,
                    'slug' => $slug,
                    'short_description' => $short,
                    'description' => $description,
                    'level' => $level,
                    'language' => $language,
                    'status' => CourseStatus::PUBLISHED,
                    'published_at' => now()->subDays($index),
                ])->save();

                foreach ($sections as $sectionTitle => $lessons) {
                    $section = $course->sections()->create(['title' => $sectionTitle, 'position' => $course->sections()->count() + 1]);

                    foreach ($lessons as $position => [$lessonTitle, $minutes, $isPreview, $content]) {
                        $section->lessons()->create([
                            'title' => $lessonTitle, 'type' => 'VIDEO', 'duration_minutes' => $minutes,
                            'is_preview' => $isPreview, 'content' => $content, 'position' => $position + 1,
                        ]);
                    }
                }
            });
        }
    }

    private function courses(): array
    {
        return [
            [
                'javascript-basics', 'javascript', 'JavaScript សម្រាប់អ្នកចាប់ផ្ដើម',
                'រៀនអំពីអថេរ លក្ខខណ្ឌ រង្វិលជុំ និងអនុគមន៍ ជាមួយលំហាត់ខ្លីៗ។',
                "• អាន និងសរសេរកូដសាមញ្ញ\n• ស្វែងរក និងកែកំហុសដោយខ្លួនឯង\n• បង្កើតកម្មវិធីតូចមួយ",
                'BEGINNER', 'km', [
                    'ចាប់ផ្ដើម' => [
                        ['តើកូដជាអ្វី?', 5, true, 'កូដគឺជាការណែនាំដែលកុំព្យូទ័រធ្វើតាមម្ដងមួយបន្ទាត់។'],
                        ['កម្មវិធីដំបូងរបស់អ្នក', 8, false, 'សាកល្បង៖ console.log("សួស្ដី")'],
                    ],
                    'អនុគមន៍' => [
                        ['គណនាមធ្យមភាគ', 15, false, 'មធ្យមភាគ = ផលបូក ÷ ចំនួន។'],
                    ],
                ],
            ],
            [
                'first-web-page', 'web', 'Build your first web page',
                'Write HTML and CSS, and finish with a page about yourself.',
                "• Structure a page with HTML\n• Change colors, sizes and spacing with CSS\n• Finish a page about yourself",
                'BEGINNER', 'en', [
                    'HTML' => [
                        ['Headings and paragraphs', 6, true, 'Use <h1> for the main heading and <p> for text.'],
                        ['Links and images', 10, false, 'A link needs an href. An image needs a src and an alt text.'],
                    ],
                    'CSS' => [
                        ['Colors and fonts', 10, false, 'A CSS rule has a selector and a list of properties.'],
                    ],
                ],
            ],
            [
                'python-data', 'python', 'Python: work with data',
                'Lists, dictionaries and files. For students who know the basics.',
                "• Choose between a list and a dictionary\n• Read and summarize data\n• Handle missing values",
                'INTERMEDIATE', 'en', [
                    'Collections' => [
                        ['Lists', 10, true, 'A list keeps its items in order: scores = [80, 90].'],
                        ['Dictionaries', 12, false, 'A dictionary finds a value by its key: ages["Sokha"].'],
                    ],
                ],
            ],
        ];
    }
}
