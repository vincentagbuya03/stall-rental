<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class FileStorageService
{
    /**
     * Store an uploaded file in Cloudinary when configured, or fall back to the public disk.
     */
    public function store(UploadedFile $file, string $folder): string
    {
        $credentials = $this->resolveCloudinaryCredentials();

        if ($credentials === null) {
            return (string) $file->store($folder, 'public');
        }

        return $this->uploadToCloudinary($file, $folder, $credentials);
    }

    /**
     * Resolve a stored path or full external URL into a browser-accessible URL.
     */
    public static function url(?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }

        return asset('storage/'.ltrim($path, '/'));
    }

    /**
     * Check whether Cloudinary credentials are configured.
     */
    public function usesCloudinary(): bool
    {
        return $this->resolveCloudinaryCredentials() !== null;
    }

    /**
     * Upload a file to Cloudinary using the signed REST Upload API (supports images and PDFs).
     *
     * @param  array{cloud_name: string, api_key: string, api_secret: string, base_folder: string}  $credentials
     */
    private function uploadToCloudinary(UploadedFile $file, string $folder, array $credentials): string
    {
        $fullFolder = trim($credentials['base_folder'].'/'.trim($folder, '/'), '/');
        $timestamp = time();
        $signaturePayload = "folder={$fullFolder}&timestamp={$timestamp}{$credentials['api_secret']}";
        $signature = sha1($signaturePayload);

        $endpoint = "https://api.cloudinary.com/v1_1/{$credentials['cloud_name']}/auto/upload";

        $response = Http::timeout(30)
            ->attach('file', (string) file_get_contents($file->getRealPath()), $file->getClientOriginalName())
            ->post($endpoint, [
                'api_key' => $credentials['api_key'],
                'timestamp' => $timestamp,
                'folder' => $fullFolder,
                'signature' => $signature,
            ]);

        if (! $response->successful()) {
            $message = $response->json('error.message') ?? $response->body();

            throw new RuntimeException("Cloudinary upload failed: {$message}");
        }

        $secureUrl = $response->json('secure_url');

        if (! is_string($secureUrl) || $secureUrl === '') {
            throw new RuntimeException('Cloudinary upload succeeded but did not return a secure_url.');
        }

        return $secureUrl;
    }

    /**
     * Resolve Cloudinary credentials from CLOUDINARY_URL or individual environment variables.
     *
     * @return array{cloud_name: string, api_key: string, api_secret: string, base_folder: string}|null
     */
    private function resolveCloudinaryCredentials(): ?array
    {
        $cloudName = config('services.cloudinary.cloud_name');
        $apiKey = config('services.cloudinary.api_key');
        $apiSecret = config('services.cloudinary.api_secret');
        $cloudinaryUrl = config('services.cloudinary.url');

        if ((! $cloudName || ! $apiKey || ! $apiSecret) && is_string($cloudinaryUrl) && $cloudinaryUrl !== '') {
            $parsed = parse_url($cloudinaryUrl);

            if (is_array($parsed) && ($parsed['scheme'] ?? '') === 'cloudinary') {
                $cloudName = $cloudName ?: ($parsed['host'] ?? null);
                $apiKey = $apiKey ?: ($parsed['user'] ?? null);
                $apiSecret = $apiSecret ?: ($parsed['pass'] ?? null);
            }
        }

        if (! is_string($cloudName) || $cloudName === '' || ! is_string($apiKey) || $apiKey === '' || ! is_string($apiSecret) || $apiSecret === '') {
            return null;
        }

        return [
            'cloud_name' => $cloudName,
            'api_key' => $apiKey,
            'api_secret' => $apiSecret,
            'base_folder' => trim((string) config('services.cloudinary.folder', 'basista-market-stall'), '/'),
        ];
    }
}
