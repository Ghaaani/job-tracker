<?php

namespace App\Http\Controllers;

use App\Http\Requests\JobApplicationRequest;
use App\Models\JobApplication;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Every query starts from the signed-in user's own applications. Another account's
 * record therefore answers 404, the same as a record that does not exist.
 */
class JobApplicationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            $request->user()->jobApplications()->latest()->latest('id')->get()
        );
    }

    public function store(JobApplicationRequest $request): JsonResponse
    {
        $job = $request->user()->jobApplications()->create(
            $request->validated() + ['date_applied' => today()->toDateString()]
        );

        return response()->json($job);
    }

    public function update(JobApplicationRequest $request, string $id): JsonResponse
    {
        $job = $this->ownedBy($request, $id);
        $job->update($request->validated());

        return response()->json($job);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $this->ownedBy($request, $id)->delete();

        return response()->json(['message' => 'Deleted successfully']);
    }

    private function ownedBy(Request $request, string $id): JobApplication
    {
        return $request->user()->jobApplications()->findOrFail($id);
    }
}
