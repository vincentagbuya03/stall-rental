<?php

namespace App\Notifications;

use App\Models\Payment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PaymentRejectedNotification extends Notification
{
    use Queueable;

    public function __construct(
        public Payment $payment,
        public string $reason,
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
        $amount = number_format((float) $this->payment->amount_paid, 2);
        $method = strtoupper(str_replace('_', ' ', (string) $this->payment->payment_method));
        $billNo = $this->payment->billing?->bill_number ?? 'N/A';
        $subject = "Action Required: Payment {$this->payment->payment_reference} Could Not Be Verified";

        return (new MailMessage)
            ->subject($subject)
            ->view('emails.municipal-notification', [
                'subjectLine' => $subject,
                'tone' => 'red',
                'badge' => 'Payment Rejected',
                'greeting' => "Hello {$notifiable->name},",
                'introLines' => [
                    "Your recent online payment submission ({$this->payment->payment_reference}) for Statement {$billNo} could not be verified by the Municipal Treasury Office.",
                ],
                'details' => [
                    'Payment Reference' => $this->payment->payment_reference,
                    'Statement of Account' => $billNo,
                    'Submitted Amount' => "PHP {$amount}",
                    'Payment Method' => $method,
                ],
                'callout' => "Reason: {$this->reason}",
                'actionText' => 'Re-submit Payment Proof',
                'actionUrl' => $this->payment->billing_id
                    ? route('vendor.payment.form', $this->payment->billing_id)
                    : route('vendor.billings'),
                'outroLines' => [
                    'Please upload a clear screenshot/receipt with a valid reference number, or pay directly via Xendit or at the Municipal Treasurer’s Office.',
                ],
                'footerOffice' => 'Office of the Municipal Treasurer · Basista, Pangasinan',
            ]);
    }
}
