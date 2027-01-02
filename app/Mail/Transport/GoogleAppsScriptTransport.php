<?php

namespace App\Mail\Transport;

use Illuminate\Support\Facades\Http;
use RuntimeException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\MessageConverter;

class GoogleAppsScriptTransport extends AbstractTransport
{
    public function __construct(
        public string $webhookUrl,
        public string $secret = '',
        public int $timeout = 15,
    ) {
        parent::__construct();
    }

    protected function doSend(SentMessage $message): void
    {
        if ($this->webhookUrl === '') {
            throw new RuntimeException('GOOGLE_APPS_SCRIPT_MAIL_URL is not configured.');
        }

        $email = MessageConverter::toEmail($message->getOriginalMessage());

        $to = $this->formatAddresses($email->getTo());
        if ($to === '') {
            throw new RuntimeException('Cannot send email without a recipient address.');
        }

        $from = $email->getFrom()[0] ?? null;
        $replyTo = $email->getReplyTo()[0] ?? null;

        $payload = [
            'secret' => $this->secret,
            'to' => $to,
            'cc' => $this->formatAddresses($email->getCc()),
            'bcc' => $this->formatAddresses($email->getBcc()),
            'replyTo' => $replyTo?->getAddress() ?? '',
            'fromName' => $from?->getName() ?: config('mail.from.name', config('app.name')),
            'subject' => (string) $email->getSubject(),
            'htmlBody' => $email->getHtmlBody() ? (string) $email->getHtmlBody() : '',
            'body' => $email->getTextBody() ? (string) $email->getTextBody() : strip_tags((string) $email->getHtmlBody()),
        ];

        $response = Http::timeout($this->timeout)
            ->retry(2, 500, throw: false)
            ->acceptJson()
            ->post($this->webhookUrl, $payload);

        if ($response->failed()) {
            throw new RuntimeException(
                'Google Apps Script mail relay failed with HTTP '.$response->status().': '.$response->body()
            );
        }

        $result = $response->json();
        if (! is_array($result) || ($result['status'] ?? null) !== 'ok') {
            $errorMessage = is_array($result)
                ? (string) ($result['message'] ?? 'Unknown relay error')
                : 'Unexpected non-JSON response from Google Apps Script. Ensure Web App access is set to "Anyone".';

            throw new RuntimeException('Google Apps Script mail relay error: '.$errorMessage);
        }
    }

    /**
     * @param  array<int, Address>  $addresses
     */
    private function formatAddresses(array $addresses): string
    {
        return implode(',', array_map(
            static fn (Address $address): string => $address->getAddress(),
            $addresses,
        ));
    }

    public function __toString(): string
    {
        return 'google_apps_script';
    }
}
