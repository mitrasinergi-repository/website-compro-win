<?php

namespace App\Http\Controllers\Admin;


use App\Http\Controllers\Controller;
use App\Models\MailConfig;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MailConfigController extends Controller
{
    //GET /api/admin/config_mail 
    public function index(): JsonResponse
    {
        $config = MailConfig::first();

        return response()->json([
            'data' => $config ?? [
                'host' => '',
                'username' => '',
                'password' => '',
                'secure' => '',
                'from_email' => '',
                'from_name' => '',
                'to_email' => '',
            ],
        ]);
    }

    //POST /api/admin/config_email/save
    public function save(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'host' => ['required', 'string', 'max:255'],
            'username' => ['nullable', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'max:255'],
            'secure' => ['nullable', 'string', 'max:20'],
            'from_email' => ['required', 'email', 'max:255'],
            'from_name' => ['required', 'string', 'max:255'],
            'to_email' => ['required', 'email', 'max:255'],
        ]);

        $secureUpper = strtoupper(trim((string) ($validated ['secure'] ?? '')));
        $port = match ($secureUpper) {
            'TLS' => 587,
            'SSL' => 465,
            default => 25,
        };

        $config = MailConfig::first();

        if ($config) {
            $config->update([
                ...$validated,
                'secure' => $secureUpper !== '' ? $secureUpper : null,
                'port' => $port,
            ]);
        } else {
            $config = MailConfig::create([
                ...$validated,
                'secure' => $secureUpper !== '' ? $secureUpper : null,
                'port' => $port,
            ]);
        }

        return response()->json([
            'message' => 'Konfigurasi email berhasil disimpan',
            'data' => $config->fresh(),
        ]);
    }
}