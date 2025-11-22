<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\Notification;
use App\Models\Requirement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class StudentController extends Controller
{
    public function dashboard(Request $request)
    {
        $user = $request->user();
        $requirements = Requirement::where('is_active', true)->get();
        $documents = $user->documents()->with('requirement')->get();
        // attach file_url for convenience (Storage::url)
        foreach ($documents as $doc) {
            try {
                $doc->file_url = Storage::url($doc->file_path);
            } catch (\Exception $e) {
                $doc->file_url = null;
            }
        }
        $notifications = Notification::where('user_id', $user->id)
                                    ->orWhereNull('user_id') // General announcements
                                    ->orderBy('created_at', 'desc')
                                    ->get();

        return response()->json([
            'user' => $user,
            'requirements' => $requirements,
            'documents' => $documents,
            'notifications' => $notifications,
        ]);
    }

    public function uploadDocument(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'requirement_id' => 'required|exists:requirements,id',
            // Allow up to 10MB to match frontend messaging
            'document' => 'required|file|mimes:pdf,doc,docx,jpg,jpeg,png|max:10240', // Max 10MB
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = $request->user();
        $requirementId = $request->input('requirement_id');

        // Check if user already uploaded this document type
        $existingDocument = $user->documents()->where('requirement_id', $requirementId)->first();
        if ($existingDocument) {
            // Optionally, allow re-uploading or return an error
            // For now, let's update the existing one
            Storage::delete($existingDocument->file_path); // Delete old file
        }

        $file = $request->file('document');
        $fileName = time() . '_' . $file->getClientOriginalName();
        $filePath = $file->storeAs('documents/' . $user->id, $fileName, 'public'); // Store in public/storage/documents/{user_id}/

        if ($existingDocument) {
            $existingDocument->update([
                'file_path' => $filePath,
                'file_name' => $file->getClientOriginalName(),
                'status' => 'pending', // Reset status on re-upload
                'uploaded_at' => now(),
            ]);
            $doc = $existingDocument->fresh();
        } else {
            $doc = Document::create([
                'user_id' => $user->id,
                'requirement_id' => $requirementId,
                'file_path' => $filePath,
                'file_name' => $file->getClientOriginalName(),
                'status' => 'pending',
                'uploaded_at' => now(),
            ]);
        }

        return response()->json(['message' => 'Document uploaded successfully', 'document' => $doc, 'file_path' => Storage::url($filePath)], 201);
    }
}