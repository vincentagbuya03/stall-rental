<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class VerificationCodeMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $logoUrl;

    public function __construct(
        public string $name,
        public string $code,
        public int $expiresInMinutes = 10,
    ) {
        $this->logoUrl = (string) config('mail.logo_url');
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Your Basista Public Market Verification Code: '.$this->code);
    }

    public function content(): Content
    {
        return new Content(view: 'emails.verification-code');
    }
}
