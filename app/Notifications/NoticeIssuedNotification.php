<?php

namespace App\Notifications;

use App\Models\Notice;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NoticeIssuedNotification extends Notification
{
    use Queueable;

    public function __construct(public Notice $notice) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $typeLabel = ucwords(str_replace('_', ' ', (string) $this->notice->type));
        $isUrgent = in_array($this->notice->type, ['notice_of_delinquency', 'violation'], true);
        $subject = "Official Market Notice {$this->notice->notice_number}: {$this->notice->title}";

        $details = [
            'Notice Number' => $this->notice->notice_number,
            'Notice Type' => $typeLabel,
            'Subject' => $this->notice->title,
        ];

        if ($this->notice->deadline_date) {
            $details['Compliance Deadline'] = $this->notice->deadline_date->format('F d, Y');
        }

        return (new MailMessage)
            ->subject($subject)
            ->view('emails.municipal-notification', [
                'subjectLine' => $subject,
                'tone' => $isUrgent ? 'red' : 'amber',
                'badge' => $isUrgent ? 'Urgent Official Notice' : 'Official Market Notice',
                'greeting' => "Hello {$notifiable->name},",
                'introLines' => [
                    "An official notice ({$this->notice->notice_number}) has been issued to your stallholder account by MEEDO Basista.",
                ],
                'details' => $details,
                'callout' => $this->notice->message,
                'actionText' => 'View & Acknowledge Notice',
                'actionUrl' => route('vendor.notices'),
                'outroLines' => [
                    'Please sign in to your Vendor Portal to review and formally acknowledge receipt of this notice.',
                ],
                'footerOffice' => 'Market Enterprise & Economic Development Office (MEEDO)',
            ]);
    }
}
