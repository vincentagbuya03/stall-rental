<?php

namespace App\Notifications;

use App\Models\Payment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PaymentConfirmedNotification extends Notification
{
    use Queueable;

    public function __construct(public Payment $payment) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $receiptNo = $this->payment->official_receipt_no ?? $this->payment->payment_reference;
        $amount = number_format((float) $this->payment->amount_paid, 2);
        $method = strtoupper($this->payment->payment_method);

        return (new MailMessage)
            ->subject("Payment Confirmed — Official Receipt #{$receiptNo}")
            ->greeting("Hello {$notifiable->name},")
            ->line("Your rental payment of PHP {$amount} via {$method} has been verified and posted to your account.")
            ->line("Official Receipt #: {$receiptNo}")
            ->action('Verify Official Receipt', route('public.receipt.verify', $receiptNo))
            ->line('Thank you — Office of the Municipal Treasurer, Basista, Pangasinan.');
    }
}
