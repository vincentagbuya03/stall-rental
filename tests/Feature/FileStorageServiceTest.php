<?php

namespace Tests\Feature;

use App\Services\FileStorageService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FileStorageServiceTest extends TestCase
{
    public function test_it_falls_back_to_public_disk_when_cloudinary_is_not_configured(): void
    {
        Storage::fake('public');
        Config::set('services.cloudinary', [
            'url' => null,
            'cloud_name' => null,
            'api_key' => null,
            'api_secret' => null,
            'folder' => 'basista-market-stall',
        ]);

        $service = new FileStorageService;
        $file = UploadedFile::fake()->image('receipt.jpg');

        $storedPath = $service->store($file, 'payments/proofs');

        $this->assertFalse($service->usesCloudinary());
        $this->assertStringStartsWith('payments/proofs/', $storedPath);
        Storage::disk('public')->assertExists($storedPath);
    }

    public function test_it_uploads_to_cloudinary_when_credentials_are_configured(): void
    {
        Config::set('services.cloudinary', [
            'url' => null,
            'cloud_name' => 'demo-cloud',
            'api_key' => '1234567890',
            'api_secret' => 'super-secret',
            'folder' => 'basista-market-stall',
        ]);

        Http::fake([
            'https://api.cloudinary.com/v1_1/demo-cloud/auto/upload' => Http::response([
                'secure_url' => 'https://res.cloudinary.com/demo-cloud/image/upload/v1/basista-market-stall/payments/proofs/receipt.jpg',
            ], 200),
        ]);

        $service = new FileStorageService;
        $file = UploadedFile::fake()->image('receipt.jpg');

        $url = $service->store($file, 'payments/proofs');

        $this->assertTrue($service->usesCloudinary());
        $this->assertSame(
            'https://res.cloudinary.com/demo-cloud/image/upload/v1/basista-market-stall/payments/proofs/receipt.jpg',
            $url
        );

        Http::assertSent(function ($request) {
            return $request->url() === 'https://api.cloudinary.com/v1_1/demo-cloud/auto/upload';
        });
    }

    public function test_it_parses_cloudinary_url_environment_variable(): void
    {
        Config::set('services.cloudinary', [
            'url' => 'cloudinary://key123:secret456@my-cloud',
            'cloud_name' => null,
            'api_key' => null,
            'api_secret' => null,
            'folder' => 'basista-market-stall',
        ]);

        Http::fake([
            'https://api.cloudinary.com/v1_1/my-cloud/auto/upload' => Http::response([
                'secure_url' => 'https://res.cloudinary.com/my-cloud/raw/upload/v1/basista-market-stall/applications/ids/id.pdf',
            ], 200),
        ]);

        $service = new FileStorageService;
        $file = UploadedFile::fake()->create('id.pdf', 120, 'application/pdf');

        $url = $service->store($file, 'applications/ids');

        $this->assertTrue($service->usesCloudinary());
        $this->assertSame(
            'https://res.cloudinary.com/my-cloud/raw/upload/v1/basista-market-stall/applications/ids/id.pdf',
            $url
        );
    }

    public function test_url_helper_resolves_both_cloudinary_and_local_paths(): void
    {
        $cloudinaryUrl = 'https://res.cloudinary.com/demo/image/upload/v1/receipt.png';

        $this->assertNull(FileStorageService::url(null));
        $this->assertNull(FileStorageService::url(''));
        $this->assertSame($cloudinaryUrl, FileStorageService::url($cloudinaryUrl));
        $this->assertStringEndsWith('/storage/payments/proofs/receipt.png', (string) FileStorageService::url('payments/proofs/receipt.png'));
    }
}
