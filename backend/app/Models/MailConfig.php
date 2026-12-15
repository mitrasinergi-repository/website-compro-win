<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MailConfig extends Model
{
    protected $table = 'mail_configs';

    protected $fillable = [
        'host',
        'port',
        'username',
        'password',
        'secure',
        'from_email',
        'from_name',
        'to_email',
    ];

    protected $casts = [
        'port' => 'integer',
    ];

    
    //Terapkan konfigurasi SMTP dari database ke konfigurasi mailer Laravel secara dinamis.
    public static function applyToMailer(): ?self
    {
        $cfg = static::first();

        if (! $cfg || empty($cfg->host)) {
            return $cfg;
        }

        $secure = strtolower(trim((string) $cfg->secure));
        $encryption = in_array($secure, ['ssl', 'tls'], true) ? $secure : null;
        $port = $cfg->port ?: ($encryption === 'tls' ? 587 : ($encryption === 'ssl' ? 465 : 25));

        config([
            'mail.default' => 'smtp',
            'mail.mailers.smtp.host' => $cfg->host,
            'mail.mailers.smtp.port' => $port,
            'mail.mailers.smtp.encryption' => $encryption,
            'mail.mailers.smtp.username' => $cfg->username,
            'mail.mailers.smtp.password' => $cfg->password,
            'mail.from.address' => $cfg->from_email ?: config('mail.from.address'),
            'mail.from.name' => $cfg->from_name ?: config('mail.from.name'),
        ]);

        app('mail.manager')->forgetMailers();

        return $cfg;
    }
}