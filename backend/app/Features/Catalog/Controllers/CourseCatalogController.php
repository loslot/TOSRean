<?php

namespace App\Features\Catalog\Controllers;

use App\Enums\CourseLevel;
use App\Features\Catalog\Resources\CourseCardResource;
use App\Features\Catalog\Resources\CourseDetailResource;
use App\Features\Catalog\Services\CatalogService;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CourseCatalogController extends Controller
{
    public function __construct(private readonly CatalogService $catalog) {}

    public function index(Request $request)
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:200'],
            'category' => ['nullable', 'string', 'max:120'],
            'level' => ['nullable', Rule::enum(CourseLevel::class)],
            'language' => ['nullable', Rule::in(['km', 'en'])],
            'sort' => ['nullable', Rule::in(['newest', 'popular'])],
        ]);

        return CourseCardResource::collection($this->catalog->list($filters));
    }

    public function show(string $slug): CourseDetailResource
    {
        return new CourseDetailResource($this->catalog->find($slug));
    }
}
