<?php

namespace App\Notifications;

use App\Models\RentalApplication;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ApplicationSubmittedNotification extends Notification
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
        $subject = "Application Received — Reference #{$this->application->reference_no}";
        $sectionName = $this->application->preferredSection?->name ?? 'Public Market';
        $stallNumber = $this->application->preferredStall?->stall_number;

        $details = [
            'Reference Number' => $this->application->reference_no,
            'Business Name' => $this->application->business_name,
            'Business Type' => $this->application->business_type,
            'Preferred Section' => $sectionName,
        ];

        if ($stallNumber) {
            $details['Preferred Stall'] = $stallNumber;
        }

        return (new MailMessage)
            ->subject($subject)
            ->view('emails.municipal-notification', [
                'subjectLine' => $subject,
                'tone' => 'green',
                'badge' => 'Application Submitted',
                'greeting' => "Hello {$this->application->applicant_name},",
                'introLines' => [
                    'We have received your online stall rental application for Basista Public Market. MEEDO staff will review your submitted documents shortly.',
                ],
                'details' => $details,
                'callout' => "Save your Reference Number ({$this->application->reference_no}). You can use it anytime to check your application status online.",
                'actionText' => 'Track Your Application',
                'actionUrl' => route('public.track', ['query' => $this->application->reference_no]),
                'outroLines' => [
                    'We will send you another email as soon as your application is approved or if additional documents are needed.',
                ],
                'footerOffice' => 'Market Enterprise & Economic Development Office (MEEDO)',
            ]);
    }
}
