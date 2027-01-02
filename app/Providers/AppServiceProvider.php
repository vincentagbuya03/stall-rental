<?php

namespace App\Providers;

use App\Mail\Transport\GoogleAppsScriptTransport;
use App\Mail\Transport\MailjetApiTransport;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if ($this->app->isProduction()) {
            URL::forceScheme('https');
        }

        Mail::extend('google_apps_script', function (array $config = []): GoogleAppsScriptTransport {
            return new GoogleAppsScriptTransport(
                webhookUrl: (string) ($config['webhook_url'] ?? ''),
                secret: (string) ($config['secret'] ?? ''),
                timeout: (int) ($config['timeout'] ?? 15),
            );
        });

        Mail::extend('mailjet_api', function (array $config = []): MailjetApiTransport {
            return new MailjetApiTransport(
                apiKey: (string) ($config['api_key'] ?? ''),
                secretKey: (string) ($config['secret_key'] ?? ''),
                timeout: (int) ($config['timeout'] ?? 15),
            );
        });
    }
}
