<?php

namespace App\Http\Controllers;

use App\Services\Repositories\PublicHomeData;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(PublicHomeData $home): Response
    {
        return Inertia::render('public/home', $home->toArray());
    }

    public function about(): Response
    {
        return Inertia::render('public/about');
    }
}
