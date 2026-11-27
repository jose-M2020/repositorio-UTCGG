<?php

namespace App\Http\Controllers;

use App\Actions\Academic\EnsureCanAdvanceTerms;
use App\Services\Academic\ImportStudentTermsService;
use App\Support\Permissions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class StudentTermImportController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware(Permissions::ability(Permissions::TERMS_IMPORT)),
        ];
    }

    public function index(): Response
    {
        return Inertia::render('panel/academic/term-import', []);
    }

    public function preview(Request $request, EnsureCanAdvanceTerms $ensure, ImportStudentTermsService $service): JsonResponse
    {
        $ensure->assertCanImport($request->user());

        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:2048'],
        ]);

        $contents = $request->file('file')->getContent();
        $rows = $service->parseCsv($contents);
        $result = $service->run($request->user(), $rows, preview: true);

        return response()->json($result);
    }

    public function apply(Request $request, EnsureCanAdvanceTerms $ensure, ImportStudentTermsService $service): JsonResponse
    {
        $ensure->assertCanImport($request->user());

        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:2048'],
        ]);

        $contents = $request->file('file')->getContent();
        $rows = $service->parseCsv($contents);
        $result = $service->run($request->user(), $rows, preview: false);

        return response()->json($result);
    }

    public function downloadRejections(Request $request): \Symfony\Component\HttpFoundation\StreamedResponse
    {
        $request->validate([
            'rejections' => ['required', 'array'],
            'rejections.*.line' => ['required', 'integer'],
            'rejections.*.student_number' => ['required', 'string'],
            'rejections.*.reason' => ['required', 'string'],
        ]);

        $filename = 'import-rejections-'.now()->format('Y-m-d-His').'.csv';

        return HttpResponse::streamDownload(function () use ($request): void {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, ['line', 'student_number', 'reason']);

            foreach ($request->input('rejections') as $row) {
                fputcsv($handle, [
                    $row['line'],
                    $row['student_number'],
                    $row['reason'],
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}