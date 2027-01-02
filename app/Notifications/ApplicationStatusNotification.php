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
        $isApproved = $this->application->status === 'approved';
        $subject = "Stall Application {$this->application->reference_no} — {$status}";

        $details = [
            'Reference Number' => $this->application->reference_no,
            'Business Name' => $this->application->business_name ?: 'N/A',
            'Application Status' => strtoupper($status),
        ];

        $introLines = $isApproved
            ? [
                "Congratulations! Your Basista Public Market stall rental application ({$this->application->reference_no}) has been approved.",
                'Your lease contract has been generated. You can now sign in to the Vendor Portal to view your assigned stall and monthly Statements of Account.',
            ]
            : [
                "Your Basista Public Market stall rental application ({$this->application->reference_no}) has been updated to: {$status}.",
            ];

        return (new MailMessage)
            ->subject($subject)
            ->view('emails.municipal-notification', [
                'subjectLine' => $subject,
                'tone' => $isApproved ? 'green' : 'amber',
                'badge' => $isApproved ? 'Application Approved' : 'Application Update',
                'greeting' => "Hello {$this->application->applicant_name},",
                'introLines' => $introLines,
                'details' => $details,
                'callout' => ! $isApproved && $this->application->remarks
                    ? "MEEDO Remarks: {$this->application->remarks}"
                    : null,
                'actionText' => $isApproved ? 'Sign In to Vendor Portal' : 'Track Application',
                'actionUrl' => $isApproved
                    ? route('login')
                    : route('public.track', ['query' => $this->application->reference_no]),
                'outroLines' => [
                    'Thank you for choosing Basista Public Market. If you have questions, please visit the MEEDO office.',
                ],
                'footerOffice' => 'Market Enterprise & Economic Development Office (MEEDO)',
            ]);
    }
}
