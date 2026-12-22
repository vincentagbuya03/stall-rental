<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class XenditService
{
    /**
     * Check whether a Xendit secret API key is configured.
     */
    public function isConfigured(): bool
    {
        $secretKey = config('services.xendit.secret_key');

        return is_string($secretKey) && trim($secretKey) !== '';
    }

    /**
     * Create a hosted Xendit Invoice (supports GCash, Maya, QR Ph, cards, and online banking).
     *
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    public function createInvoice(array $payload): array
    {
        $secretKey = $this->resolveSecretKey();
        $endpoint = $this->baseUrl().'/v2/invoices';

        $response = Http::withBasicAuth($secretKey, '')
            ->acceptJson()
            ->timeout(30)
            ->post($endpoint, $payload);

        if (! $response->successful()) {
            $message = $response->json('message') ?? $response->body();

            throw new RuntimeException("Xendit invoice creation failed: {$message}");
        }

        $data = $response->json();

        if (! is_array($data) || empty($data['id']) || empty($data['invoice_url'])) {
            throw new RuntimeException('Xendit invoice creation succeeded but returned an incomplete payload.');
        }

        return $data;
    }

    /**
     * Retrieve an existing Xendit Invoice by its Xendit invoice ID.
     *
     * @return array<string, mixed>
     */
    public function getInvoice(string $invoiceId): array
    {
        $secretKey = $this->resolveSecretKey();
        $endpoint = $this->baseUrl().'/v2/invoices/'.urlencode($invoiceId);

        $response = Http::withBasicAuth($secretKey, '')
            ->acceptJson()
            ->timeout(30)
            ->get($endpoint);

        if (! $response->successful()) {
            $message = $response->json('message') ?? $response->body();

            throw new RuntimeException("Unable to fetch Xendit invoice: {$message}");
        }

        $data = $response->json();

        if (! is_array($data)) {
            throw new RuntimeException('Xendit returned an invalid invoice response.');
        }

        return $data;
    }

    /**
     * Verify the x-callback-token header sent by Xendit webhooks.
     */
    public function verifyWebhookToken(?string $providedToken): bool
    {
        $expectedToken = config('services.xendit.webhook_token');

        if (! is_string($expectedToken) || trim($expectedToken) === '') {
            return false;
        }

        if (! is_string($providedToken) || $providedToken === '') {
            return false;
        }

        return hash_equals($expectedToken, $providedToken);
    }

    /**
     * Map a Xendit payment channel string into the application's payment_method value.
     */
    public function mapPaymentMethod(?string $channel): string
    {
        $normalized = strtoupper(trim((string) $channel));

        if ($normalized === '') {
            return 'xendit';
        }

        if (str_contains($normalized, 'GCASH')) {
            return 'gcash';
        }

        if (str_contains($normalized, 'MAYA')) {
            return 'maya';
        }

        if (
            str_contains($normalized, 'BPI')
            || str_contains($normalized, 'UBP')
            || str_contains($normalized, 'BDO')
            || str_contains($normalized, 'RCBC')
            || str_contains($normalized, 'CHINABANK')
            || str_contains($normalized, 'BANK')
        ) {
            return 'bank_transfer';
        }

        return 'xendit';
    }

    private function resolveSecretKey(): string
    {
        $secretKey = config('services.xendit.secret_key');

        if (! is_string($secretKey) || trim($secretKey) === '') {
            throw new RuntimeException('Xendit secret key is not configured.');
        }

        return trim($secretKey);
    }

    private function baseUrl(): string
    {
        $baseUrl = config('services.xendit.base_url', 'https://api.xendit.co');

        return rtrim(is_string($baseUrl) && $baseUrl !== '' ? $baseUrl : 'https://api.xendit.co', '/');
    }
}
