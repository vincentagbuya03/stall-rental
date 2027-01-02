<?php

namespace App\Mail\Transport;

use Illuminate\Support\Facades\Http;
use RuntimeException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\MessageConverter;

class MailjetApiTransport extends AbstractTransport
{
    private const ENDPOINT = 'https://api.mailjet.com/v3.1/send';

    public function __construct(
        public string $apiKey,
        public string $secretKey,
        public int $timeout = 15,
    ) {
        parent::__construct();
    }

    protected function doSend(SentMessage $message): void
    {
        if ($this->apiKey === '' || $this->secretKey === '') {
            throw new RuntimeException('MAILJET_API_KEY and MAILJET_SECRET_KEY must be configured.');
        }

        $email = MessageConverter::toEmail($message->getOriginalMessage());

        $to = $this->formatRecipients($email->getTo());
        if ($to === []) {
            throw new RuntimeException('Cannot send email without a recipient address.');
        }

        $from = $email->getFrom()[0] ?? null;
        $fromEmail = $from?->getAddress() ?: (string) config('mail.from.address');
        $fromName = $from?->getName() ?: (string) config('mail.from.name', config('app.name'));

        if ($fromEmail === '') {
            throw new RuntimeException('MAIL_FROM_ADDRESS must be configured for Mailjet.');
        }

        $htmlBody = $email->getHtmlBody() ? (string) $email->getHtmlBody() : '';
        $textBody = $email->getTextBody()
            ? (string) $email->getTextBody()
            : trim(strip_tags($htmlBody));

        $payloadMessage = [
            'From' => [
                'Email' => $fromEmail,
                'Name' => $fromName,
            ],
            'To' => $to,
            'Subject' => (string) $email->getSubject(),
            'TextPart' => $textBody,
        ];

        if ($htmlBody !== '') {
            $payloadMessage['HTMLPart'] = $htmlBody;
        }

        $cc = $this->formatRecipients($email->getCc());
        if ($cc !== []) {
            $payloadMessage['Cc'] = $cc;
        }

        $bcc = $this->formatRecipients($email->getBcc());
        if ($bcc !== []) {
            $payloadMessage['Bcc'] = $bcc;
        }

        $replyTo = $email->getReplyTo()[0] ?? null;
        if ($replyTo !== null) {
            $payloadMessage['ReplyTo'] = [
                'Email' => $replyTo->getAddress(),
                'Name' => $replyTo->getName() ?: $replyTo->getAddress(),
            ];
        }

        $attachments = [];
        foreach ($email->getAttachments() as $attachment) {
            $attachments[] = [
                'ContentType' => $attachment->getMediaType().'/'.$attachment->getMediaSubtype(),
                'Filename' => $attachment->getFilename() ?: 'attachment',
                'Base64Content' => base64_encode($attachment->getBody()),
            ];
        }

        if ($attachments !== []) {
            $payloadMessage['Attachments'] = $attachments;
        }

        $response = Http::withBasicAuth($this->apiKey, $this->secretKey)
            ->timeout($this->timeout)
            ->retry(2, 500, throw: false)
            ->acceptJson()
            ->post(self::ENDPOINT, [
                'Messages' => [$payloadMessage],
            ]);

        if ($response->failed()) {
            throw new RuntimeException(
                'Mailjet API failed with HTTP '.$response->status().': '.$response->body()
            );
        }

        $result = $response->json();
        $firstMessage = is_array($result) ? ($result['Messages'][0] ?? null) : null;

        if (! is_array($firstMessage) || ($firstMessage['Status'] ?? null) !== 'success') {
            $errors = is_array($firstMessage) ? ($firstMessage['Errors'] ?? []) : [];
            $errorDetail = is_array($errors) && $errors !== []
                ? json_encode($errors)
                : $response->body();

            throw new RuntimeException('Mailjet API rejected message: '.$errorDetail);
        }
    }

    /**
     * @param  array<int, Address>  $addresses
     * @return array<int, array{Email: string, Name: string}>
     */
    private function formatRecipients(array $addresses): array
    {
        return array_values(array_map(
            static fn (Address $address): array => [
                'Email' => $address->getAddress(),
                'Name' => $address->getName() ?: $address->getAddress(),
            ],
            $addresses,
        ));
    }

    public function __toString(): string
    {
        return 'mailjet_api';
    }
}
