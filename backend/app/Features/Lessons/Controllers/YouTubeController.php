<?php

namespace App\Features\Lessons\Controllers;

use App\Features\Lessons\Resources\YouTubeVideoResource;
use App\Features\Lessons\Rules\YouTubeLink;
use App\Features\Lessons\Services\YouTubeService;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class YouTubeController extends Controller
{
    public function video(Request $request, YouTubeService $youtube): YouTubeVideoResource
    {
        $data = $request->validate(['url' => ['required', 'string', 'max:255', new YouTubeLink]]);

        return new YouTubeVideoResource($youtube->video(YouTubeService::videoId($data['url'])));
    }
}
