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
        $method = strtoupper(str_replace('_', ' ', (string) $this->payment->payment_method));
        $billNo = $this->payment->billing?->bill_number ?? 'N/A';
        $subject = "Payment Confirmed — Official Receipt #{$receiptNo}";

        return (new MailMessage)
            ->subject($subject)
            ->view('emails.municipal-notification', [
                'subjectLine' => $subject,
                'tone' => 'green',
                'badge' => 'Payment Verified',
                'greeting' => "Hello {$notifiable->name},",
                'introLines' => [
                    "Your rental payment of PHP {$amount} via {$method} has been verified and posted to your Basista Public Market account.",
                ],
                'details' => [
                    'Official Receipt #' => $receiptNo,
                    'Statement of Account' => $billNo,
                    'Amount Paid' => "PHP {$amount}",
                    'Payment Method' => $method,
                    'Date Posted' => ($this->payment->payment_date ?? now())->format('F d, Y'),
                ],
                'actionText' => 'Verify Official Receipt',
                'actionUrl' => route('public.receipt.verify', $receiptNo),
                'outroLines' => [
                    'Keep this email for your records. You may verify or print your Official Receipt anytime from the Vendor Portal.',
                ],
                'footerOffice' => 'Office of the Municipal Treasurer · Basista, Pangasinan',
            ]);
    }
}
