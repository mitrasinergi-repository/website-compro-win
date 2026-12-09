<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    // GET /api/admin/message
    public function index(): JsonResponse
    {
        $messages = ContactMessage::orderByDesc('created_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (ContactMessage $m) => [
                'id' => $m->id,
                'name' => $m->name,
                'email' => $m->email,
                'subject' => $m->subject,
                'message' => $m->message,
                'is_read' => (bool) $m->is_read,
                'ip_address' => $m->ip_address,
                'created_at' => $m->created_at?->format('d M Y, H:i'),
            ]);

        $unreadCount = ContactMessage::where('is_read', false)->count();

        return response()->json([
            'messages' => $messages,
            'unread_count' => $unreadCount,
        ]);
    }

    // GET /api/admin/message/get_by_id
    public function get_by_id(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:contact_messages,id'])['id'];
        $msg = ContactMessage::findOrFail($id);

        if (! $msg->is_read) {
            $msg->update(['is_read' => true]);
        }

        return response()->json([
            'message' => [
                'id' => $msg->id,
                'name' => $msg->name,
                'email' => $msg->email,
                'subject' => $msg->subject,
                'message' => $msg->message,
                'is_read' => true,
                'ip_address' => $msg->ip_address,
                'created_at' => $msg->created_at?->format('d M Y, H:i'),
            ],
        ]);
    }

    // POST /api/admin/message/mark_read
    public function mark_read(Request $request): JsonResponse
    {
        $data = $request->validate([
            'id' => 'required|integer|exists:contact_messages,id',
            'is_read' => 'nullable|boolean',
        ]);

        $msg = ContactMessage::findOrFail($data['id']);
        $msg->is_read = array_key_exists('is_read', $data) ? (bool) $data['is_read'] : ! $msg->is_read;
        $msg->save();

        return response()->json([
            'message' => $msg->is_read ? 'Pesan ditandai sudah dibaca.' : 'Pesan ditandai belum dibaca.',
            'is_read' => (bool) $msg->is_read,
        ]);
    }

    // POST /api/admin/message/delete
    public function delete(Request $request): JsonResponse
    {
        $id = $request->validate(['id' => 'required|integer|exists:contact_messages,id'])['id'];
        ContactMessage::findOrFail($id)->delete();

        return response()->json([
            'message' => 'Pesan berhasil dihapus.',
        ]);
    }
}