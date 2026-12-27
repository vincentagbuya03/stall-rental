<?php

namespace App\Notifications;

use App\Models\Billing;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class MonthlyBillingGeneratedNotification extends Notification
{
    use Queueable;

    public function __construct(public Billing $billing) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $amount = number_format((float) $this->billing->total_amount, 2);
        $dueDate = $this->billing->due_date?->format('F d, Y') ?? 'N/A';

        return (new MailMessage)
            ->subject("New Billing Statement {$this->billing->bill_number} ({$this->billing->billing_month})")
            ->greeting("Hello {$notifiable->name},")
            ->line("Your Statement of Account ({$this->billing->bill_number}) for {$this->billing->billing_month} has been issued.")
            ->line("Total Amount Due: PHP {$amount}")
            ->line("Due Date: {$dueDate}")
            ->action('Pay Online Now', route('vendor.payment.form', $this->billing->id))
            ->line('Thank you for your prompt settlement — Office of the Municipal Treasurer, Basista.');
    }
}
