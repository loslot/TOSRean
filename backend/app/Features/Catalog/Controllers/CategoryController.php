<?php

namespace App\Features\Catalog\Controllers;

use App\Features\Catalog\Resources\CategoryResource;
use App\Http\Controllers\Controller;
use App\Models\Category;

class CategoryController extends Controller
{
    public function index()
    {
        return CategoryResource::collection(
            Category::where('is_active', true)->orderBy('sort_order')->orderBy('id')->get()
        );
    }
}
