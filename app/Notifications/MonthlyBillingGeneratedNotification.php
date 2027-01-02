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
        $stallNumber = $this->billing->stall?->stall_number ?? 'Assigned Stall';
        $subject = "New Billing Statement {$this->billing->bill_number} ({$this->billing->billing_month})";

        return (new MailMessage)
            ->subject($subject)
            ->view('emails.municipal-notification', [
                'subjectLine' => $subject,
                'tone' => 'blue',
                'badge' => 'Monthly Statement of Account',
                'greeting' => "Hello {$notifiable->name},",
                'introLines' => [
                    "Your Statement of Account ({$this->billing->bill_number}) for {$this->billing->billing_month} has been issued by the Office of the Municipal Treasurer.",
                ],
                'details' => [
                    'SOA / Bill Number' => $this->billing->bill_number,
                    'Billing Period' => $this->billing->billing_month,
                    'Stall Number' => $stallNumber,
                    'Total Amount Due' => "PHP {$amount}",
                    'Due Date' => $dueDate,
                ],
                'callout' => 'Please settle your account on or before the due date to avoid statutory late surcharges under the Municipal Market Ordinance.',
                'actionText' => 'Pay Online Now',
                'actionUrl' => route('vendor.payment.form', $this->billing->id),
                'outroLines' => [
                    'You can pay online via GCash, Maya, or Bank Transfer through the Vendor Portal, or settle over-the-counter at the Municipal Treasurer’s Office.',
                ],
                'footerOffice' => 'Office of the Municipal Treasurer · Basista, Pangasinan',
            ]);
    }
}
