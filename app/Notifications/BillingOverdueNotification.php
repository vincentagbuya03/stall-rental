<?php

namespace App\Notifications;

use App\Models\Billing;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class BillingOverdueNotification extends Notification
{
    use Queueable;

    public function __construct(
        public Billing $billing,
        public float $appliedPenalty = 0.0,
    ) {}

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
        $penaltyTotal = number_format((float) $this->billing->penalty_fee, 2);
        $dueDate = $this->billing->due_date?->format('F d, Y') ?? 'N/A';
        $stallNumber = $this->billing->stall?->stall_number ?? 'Assigned Stall';
        $subject = "Overdue Notice: Billing {$this->billing->bill_number} (Balance PHP {$balance})";

        $details = [
            'SOA / Bill Number' => $this->billing->bill_number,
            'Billing Period' => $this->billing->billing_month,
            'Stall Number' => $stallNumber,
            'Original Due Date' => $dueDate,
        ];

        if ((float) $this->billing->penalty_fee > 0) {
            $details['Late Surcharge / Penalty'] = "PHP {$penaltyTotal}";
        }

        $details['Total Balance Due'] = "PHP {$balance}";

        $callout = $this->appliedPenalty > 0
            ? 'A statutory late surcharge of PHP '.number_format($this->appliedPenalty, 2).' has been added pursuant to the Municipal Market Ordinance. Please settle your balance immediately to avoid further penalties or delinquency action.'
            : 'This statement is now past due. Please settle your remaining balance immediately to avoid late surcharges or delinquency notices.';

        return (new MailMessage)
            ->subject($subject)
            ->view('emails.municipal-notification', [
                'subjectLine' => $subject,
                'tone' => 'red',
                'badge' => 'Overdue Billing Alert',
                'greeting' => "Hello {$notifiable->name},",
                'introLines' => [
                    "Your Statement of Account ({$this->billing->bill_number}) for {$this->billing->billing_month} is now marked as OVERDUE.",
                ],
                'details' => $details,
                'callout' => $callout,
                'actionText' => 'Pay Balance Now',
                'actionUrl' => route('vendor.payment.form', $this->billing->id),
                'outroLines' => [
                    'If you have already settled this account, please disregard this message or present your Official Receipt at the Municipal Treasurer’s Office.',
                ],
                'footerOffice' => 'Office of the Municipal Treasurer · Basista, Pangasinan',
            ]);
    }
}
