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
        $mail = (new MailMessage)
            ->subject("Official Market Notice {$this->notice->notice_number}: {$this->notice->title}")
            ->greeting("Hello {$notifiable->name},")
            ->line("An official notice ({$this->notice->notice_number}) has been issued by MEEDO Basista.")
            ->line($this->notice->message);

        if ($this->notice->deadline_date) {
            $mail->line('Compliance Deadline: '.$this->notice->deadline_date->format('F d, Y'));
        }

        return $mail
            ->action('View & Acknowledge Notice', route('vendor.notices'))
            ->line('Basista Public Market Administration (MEEDO).');
    }
}
