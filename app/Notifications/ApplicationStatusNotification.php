<?php

namespace App\Notifications;

use App\Models\RentalApplication;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ApplicationStatusNotification extends Notification
{
    use Queueable;

    public function __construct(public RentalApplication $application) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $status = ucfirst($this->application->status);
        $mail = (new MailMessage)
            ->subject("Stall Application {$this->application->reference_no} — {$status}")
            ->greeting("Hello {$this->application->applicant_name},")
            ->line("Your Basista Public Market stall rental application ({$this->application->reference_no}) has been updated to: {$status}.");

        if ($this->application->status === 'approved') {
            $mail->line('Your lease contract has been created. You can now sign in to the Vendor Portal to view your assigned stall and monthly billing statements.')
                ->action('Sign In to Vendor Portal', route('login'));
        } else {
            if ($this->application->remarks) {
                $mail->line("Remarks: {$this->application->remarks}");
            }
            $mail->action('Track Application', route('public.track', ['query' => $this->application->reference_no]));
        }

        return $mail->line('Thank you — Basista Public Market Administration (MEEDO).');
    }
}
