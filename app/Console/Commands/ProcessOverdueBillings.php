<?php

namespace App\Console\Commands;

use App\Models\ActivityLog;
use App\Models\Billing;
use App\Notifications\BillingOverdueNotification;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Throwable;

class ProcessOverdueBillings extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'billings:process-overdue
                            {--apply-penalty : Apply late surcharge to newly overdue bills without an existing penalty}
                            {--penalty=200 : Late surcharge amount in PHP}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Mark past-due unpaid/partially-paid billings as overdue and optionally apply late penalties.';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $today = Carbon::today();
        $applyPenalty = (bool) $this->option('apply-penalty');
        $penaltyAmount = max(0, (float) $this->option('penalty'));

        $pastDueBillings = Billing::with(['vendor', 'stall'])
            ->whereIn('status', ['unpaid', 'partially_paid'])
            ->whereDate('due_date', '<', $today)
            ->where('balance', '>', 0)
            ->get();

        $markedCount = 0;
        $penalizedCount = 0;

        foreach ($pastDueBillings as $billing) {
            $updates = ['status' => 'overdue'];
            $appliedPenalty = 0.0;

            if ($applyPenalty && $penaltyAmount > 0 && (float) $billing->penalty_fee <= 0) {
                $updates['penalty_fee'] = round((float) $billing->penalty_fee + $penaltyAmount, 2);
                $updates['total_amount'] = round((float) $billing->total_amount + $penaltyAmount, 2);
                $updates['balance'] = round((float) $billing->balance + $penaltyAmount, 2);
                $appliedPenalty = $penaltyAmount;
                $penalizedCount++;
            }

            $billing->update($updates);
            $markedCount++;

            if ($billing->vendor) {
                try {
                    $billing->vendor->notify(new BillingOverdueNotification($billing->fresh(['stall']), $appliedPenalty));
                } catch (Throwable $exception) {
                    report($exception);
                }
            }
        }

        if ($markedCount > 0) {
            ActivityLog::log(
                'OVERDUE_BILLINGS_PROCESSED',
                "Marked {$markedCount} past-due billing(s) as overdue".($penalizedCount > 0 ? " and applied ₱{$penaltyAmount} penalty to {$penalizedCount} bill(s)." : '.')
            );
        }

        $summary = "Processed overdue billings: {$markedCount} marked overdue".($penalizedCount > 0 ? ", {$penalizedCount} penalized (₱".number_format($penaltyAmount, 2).' each).' : '.');
        $this->info($summary);

        return self::SUCCESS;
    }
}
