<?php

namespace App\Features\Lessons\Controllers;

use App\Features\Lessons\Resources\LessonResource;
use App\Features\Lessons\Services\LessonService;
use App\Http\Controllers\Controller;

class LessonPreviewController extends Controller
{
    public function show(LessonService $lessons, int $id): LessonResource
    {
        return new LessonResource($lessons->findPreview($id));
    }
}
