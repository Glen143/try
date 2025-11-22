<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\Notification;
use App\Models\Requirement;
use App\Models\User;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

// ...existing code...


class AdminController extends Controller
{
    // Delete an announcement/notification by id
    public function destroyAnnouncement($id)
    {
        $announcement = Notification::findOrFail($id);
        // Only allow deleting general/landing announcements (not student-specific notifications)
        if ($announcement->user_id !== null && $announcement->target !== 'landing' && $announcement->target !== 'students') {
            return response()->json(['error' => 'Cannot delete this notification.'], 403);
        }
        $announcement->delete();
        return response()->json(['message' => 'Announcement deleted successfully.']);
    }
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
        return response()->json($students);
    }

    public function studentProfile($id)
    {
        $student = User::with(['documents.requirement'])->findOrFail($id);
        $requirements = Requirement::all(); // All possible requirements

        // Map uploaded documents to requirements for easier display
        $studentDocuments = $student->documents->keyBy('requirement_id');
        $documentsWithStatus = $requirements->map(function ($requirement) use ($studentDocuments) {
            $document = $studentDocuments->get($requirement->id);
            if ($document) {
                // attach an accessible url for frontend convenience
                try {
                    $document->file_url = Storage::url($document->file_path);
                } catch (\Exception $e) {
                    $document->file_url = null;
                }
            }
            return [
                'requirement' => $requirement,
                'document' => $document ? $document : null,
            ];
        });

        $notifications = Notification::where('user_id', $student->id)->with('admin')->orderBy('created_at', 'desc')->get();

        return response()->json([
            'student' => $student,
            'documents_status' => $documentsWithStatus,
            'notifications' => $notifications,
        ]);
    }

    // Return students who have submitted documents grouped by school
    public function requirementsBySchool()
    {
        $studentsWithDocs = User::where('role', 'student')
            ->whereHas('documents')
            ->with(['documents.requirement'])
            ->get()
            ->map(function ($student) {
                $student->submitted_requirements = $student->documents->map(function($d) {
                    return [
                        'requirement_id' => $d->requirement_id,
                        'requirement' => $d->requirement,
                        'status' => $d->status,
                        'uploaded_at' => $d->uploaded_at,
                    ];
                });
                return $student;
            });

        // Group by school (nullable school becomes 'Unknown')
        $grouped = $studentsWithDocs->groupBy(function ($s) { return $s->school ?? 'Unknown'; });

        return response()->json($grouped->map(function ($group) {
            return $group->values();
        }));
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

        // Create a notification for the student so they can see admin feedback in their tracking
        try {
            $adminId = $request->user() ? $request->user()->id : null;
            $requirementName = $document->requirement ? $document->requirement->name : 'Requirement';
            $statusLabel = $request->input('status');
            $adminNotes = $request->input('admin_notes');

            $notification = Notification::create([
                'user_id' => $document->user_id,
                'admin_id' => $adminId,
                'title' => "{$requirementName} - {$statusLabel}",
                'message' => $adminNotes ? $adminNotes : "Your {$requirementName} was marked as {$statusLabel} by an administrator.",
                'type' => 'document_feedback',
            ]);
        } catch (\Exception $e) {
            // If notification creation fails, continue but log the error so admin action still succeeds
            logger()->error('Failed to create document review notification: ' . $e->getMessage());
            $notification = null;
        }

        return response()->json(['message' => 'Document reviewed successfully', 'document' => $document, 'notification' => $notification]);
    }

    public function sendNotification(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'nullable|exists:users,id', // Can be null for general announcements
            'title' => 'required|string|max:255',
            'message' => 'required|string',
            'type' => 'in:general,alert,deadline,document_feedback',
            'target' => 'nullable|in:landing,students,student',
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
            'target' => $request->input('target', 'students'),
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
        $approvedDocuments = Document::where('status', 'approved')->count();

        // Applications (from public Apply modal)
        $pendingApplications = \App\Models\Application::where('status', 'pending')->count();
        $approvedApplications = \App\Models\Application::where('status', 'accepted')->count();

        return response()->json([
            'total_students' => $totalStudents,
            'approved_students' => $approvedStudents,
            'pending_students' => $pendingStudents,
            'total_documents' => $totalDocuments,
            'pending_documents' => $pendingDocuments,
            'approved_documents' => $approvedDocuments,
            'pending_applicants' => $pendingApplications,
            'approved_applicants' => $approvedApplications,
        ]);
    }

    public function requirementDefinitions()
    {
        $definitions = Requirement::orderBy('created_at', 'desc')->get();
        return response()->json($definitions);
    }

    public function createRequirement(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_active' => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $requirement = Requirement::create([
            'name' => $request->input('name'),
            'description' => $request->input('description'),
            'is_active' => $request->input('is_active', true),
        ]);

        return response()->json($requirement, 201);
    }

    public function updateRequirement(Request $request, $id)
    {
        $requirement = Requirement::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_active' => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $requirement->update([
            'name' => $request->input('name'),
            'description' => $request->input('description'),
            'is_active' => $request->input('is_active', $requirement->is_active),
        ]);

        return response()->json($requirement->fresh());
    }
}
