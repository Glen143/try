<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ApplicationController extends Controller
{
    // Public endpoint to submit an application
    public function store(Request $request)
    {
        $v = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'contact' => 'nullable|string|max:100',
            'reason' => 'nullable|string',
        ]);

        if ($v->fails()) {
            return response()->json(['errors' => $v->errors()], 422);
        }

        $app = Application::create([
            'name' => $request->input('name'),
            'email' => $request->input('email'),
            'contact_number' => $request->input('contact'),
            'reason' => $request->input('reason'),
            'status' => 'pending',
        ]);

        return response()->json(['message' => 'Application received', 'application' => $app], 201);
    }

    // Admin: list applications
    public function index(Request $request)
    {
        $apps = Application::orderBy('created_at', 'desc')->get();
        return response()->json($apps);
    }

    // Admin: update status
    public function update(Request $request, $id)
    {
        $app = Application::find($id);
        if (!$app) return response()->json(['message' => 'Not found'], 404);

        $v = Validator::make($request->all(), [
            'status' => 'required|in:pending,accepted,rejected',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $app->update(['status' => $request->input('status')]);
        return response()->json($app);
    }
}
