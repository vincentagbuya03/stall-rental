<?php

namespace App\Notifications;

use App\Models\Billing;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PaymentReminderNotification extends Notification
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
        $balance = number_format((float) $this->billing->balance, 2);
        $dueDate = $this->billing->due_date?->format('F d, Y') ?? 'N/A';
        $stallNumber = $this->billing->stall?->stall_number ?? 'Assigned Stall';
        $isOverdue = $this->billing->status === 'overdue';
        $subject = "Payment Reminder: Statement {$this->billing->bill_number} (PHP {$balance} Due)";

        return (new MailMessage)
            ->subject($subject)
            ->view('emails.municipal-notification', [
                'subjectLine' => $subject,
                'tone' => $isOverdue ? 'red' : 'amber',
                'badge' => $isOverdue ? 'Urgent Payment Reminder' : 'Payment Reminder',
                'greeting' => "Hello {$notifiable->name},",
                'introLines' => [
                    "This is a friendly reminder from Basista Public Market Administration regarding your open Statement of Account ({$this->billing->bill_number}) for {$this->billing->billing_month}.",
                ],
                'details' => [
                    'SOA / Bill Number' => $this->billing->bill_number,
                    'Billing Period' => $this->billing->billing_month,
                    'Stall Number' => $stallNumber,
                    'Due Date' => $dueDate,
                    'Remaining Balance' => "PHP {$balance}",
                ],
                'callout' => $isOverdue
                    ? 'This billing statement is currently overdue. Please settle your balance promptly to keep your stall lease in good standing.'
                    : 'Please settle your remaining balance on or before the due date to keep your stall lease in good standing.',
                'actionText' => 'Pay Online Now',
                'actionUrl' => route('vendor.payment.form', $this->billing->id),
                'outroLines' => [
                    'You can pay conveniently online through the Vendor Portal or over-the-counter at the Office of the Municipal Treasurer.',
                ],
                'footerOffice' => 'Office of the Municipal Treasurer · Basista, Pangasinan',
            ]);
    }
}
