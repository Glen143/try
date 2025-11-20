<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\Notification;
use App\Models\Requirement;
use App\Models\User;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function pending()
    {
        return response()->json(User::where('is_approved', false)->where('role', 'student')->get());
    }

    // List all announcements (general notifications)
    public function announcements()
    {
        // Only general announcements (user_id is null)
        $announcements = \App\Models\Notification::whereNull('user_id')->orderBy('created_at', 'desc')->get();
        return response()->json($announcements);
    }

    public function allStudents()
    {
        $students = User::where('role', 'student')->get()->map(function ($student) {
            $student->status = $student->is_approved ? 'approved' : 'pending';
            return $student;
        });
        return response()->json(['students' => $students]);
    }

    public function studentProfile($id)
    {
        $student = User::with(['documents.requirement'])->findOrFail($id);
        $requirements = Requirement::all(); // All possible requirements

        // Map uploaded documents to requirements for easier display
        $studentDocuments = $student->documents->keyBy('requirement_id');
        $documentsWithStatus = $requirements->map(function ($requirement) use ($studentDocuments) {
            $document = $studentDocuments->get($requirement->id);
            return [
                'requirement' => $requirement,
                'document' => $document ? $document : null,
            ];
        });

        return response()->json([
            'student' => $student,
            'documents_status' => $documentsWithStatus,
            'notifications' => Notification::where('user_id', $student->id)->orderBy('created_at', 'desc')->get(),
        ]);
    }

    public function approve($id)
    {
        $user = User::findOrFail($id);
        $user->update(['is_approved' => true]);
        return response()->json(['message' => 'User approved', 'user' => $user->fresh()]);
    }

    public function reject($id)
    {
        User::findOrFail($id)->delete();
        return response()->json(['message' => 'User rejected']);
    }

    public function reviewDocument(Request $request, $documentId)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:approved,rejected',
            'admin_notes' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $document = Document::findOrFail($documentId);
        $document->update([
            'status' => $request->input('status'),
            'admin_notes' => $request->input('admin_notes'),
        ]);

        return response()->json(['message' => 'Document reviewed successfully', 'document' => $document]);
    }

    public function sendNotification(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'nullable|exists:users,id', // Can be null for general announcements
            'title' => 'required|string|max:255',
            'message' => 'required|string',
            'type' => 'in:general,alert,deadline,document_feedback',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $notification = Notification::create([
            'user_id' => $request->input('user_id'),
            'admin_id' => $request->user()->id, // Assuming admin is logged in
            'title' => $request->input('title'),
            'message' => $request->input('message'),
            'type' => $request->input('type', 'general'),
        ]);

        return response()->json(['message' => 'Notification sent successfully', 'notification' => $notification]);
    }

    public function dashboardStats()
    {
        $totalStudents = User::where('role', 'student')->count();
        $approvedStudents = User::where('role', 'student')->where('is_approved', true)->count();
        $pendingStudents = User::where('role', 'student')->where('is_approved', false)->count();
        $totalDocuments = Document::count();
        $pendingDocuments = Document::where('status', 'pending')->count();

        return response()->json([
            'total_students' => $totalStudents,
            'approved_students' => $approvedStudents,
            'pending_students' => $pendingStudents,
            'total_documents' => $totalDocuments,
            'pending_documents' => $pendingDocuments,
        ]);
    }
}
