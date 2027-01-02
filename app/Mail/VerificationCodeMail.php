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
        $this->logoUrl = (string) env(
            'MAIL_LOGO_URL',
            'https://res.cloudinary.com/gvcbsjtr/image/upload/v1798867887/basista-market-stall/branding/u55ibaelea5uazffdivd.png'
        );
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
