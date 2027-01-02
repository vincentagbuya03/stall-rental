@php
    $logoUrl = $logoUrl ?? config('mail.logo_url');
    $tone = $tone ?? 'green';
    $tones = [
        'green' => ['bg' => '#eef7f1', 'text' => '#14532d', 'border' => '#d5ecdd', 'btn' => '#103826'],
        'amber' => ['bg' => '#fffbeb', 'text' => '#92400e', 'border' => '#fde68a', 'btn' => '#b45309'],
        'red' => ['bg' => '#fef2f2', 'text' => '#991b1b', 'border' => '#fecaca', 'btn' => '#b91c1c'],
        'blue' => ['bg' => '#eff6ff', 'text' => '#1e40af', 'border' => '#bfdbfe', 'btn' => '#1d4ed8'],
    ];
    $palette = $tones[$tone] ?? $tones['green'];
    $badgeText = $badge ?? 'Official Notification';
    $greetingText = $greeting ?? 'Hello,';
    $introLines = $introLines ?? [];
    $details = $details ?? [];
    $callout = $callout ?? null;
    $actionText = $actionText ?? null;
    $actionUrl = $actionUrl ?? null;
    $outroLines = $outroLines ?? [];
    $footerOffice = $footerOffice ?? 'Market Enterprise & Economic Development Office (MEEDO)';
@endphp
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $subjectLine ?? 'Basista Public Market' }}</title>
</head>
<body style="margin:0;padding:0;background-color:#f6f4ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:#1c1a16;-webkit-font-smoothing:antialiased;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f6f4ee;padding:32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:580px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e6e0d3;box-shadow:0 4px 20px rgba(16,56,38,0.08);">
                    <!-- Municipal Header Banner -->
                    <tr>
                        <td style="background-color:#103826;padding:28px 32px;border-bottom:4px solid #f5b82e;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td width="64" valign="middle" style="padding-right:16px;">
                                        <img src="{{ $logoUrl }}" alt="Municipality of Basista Official Seal" width="58" height="58" style="display:block;width:58px;height:58px;border-radius:50%;border:2px solid #f5b82e;background-color:#ffffff;object-fit:cover;">
                                    </td>
                                    <td valign="middle">
                                        <div style="font-size:19px;font-weight:700;color:#ffffff;line-height:1.25;letter-spacing:-0.01em;">
                                            Basista Public Market
                                        </div>
                                        <div style="font-size:11px;font-weight:700;color:#f5b82e;letter-spacing:0.12em;text-transform:uppercase;margin-top:4px;">
                                            Municipality of Basista &middot; Pangasinan
                                        </div>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding:34px 32px 28px 32px;">
                            <div style="display:inline-block;background-color:{{ $palette['bg'] }};color:{{ $palette['text'] }};font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;padding:6px 12px;border-radius:999px;border:1px solid {{ $palette['border'] }};margin-bottom:18px;">
                                &#9679;&nbsp; {{ $badgeText }}
                            </div>

                            <h1 style="margin:0 0 12px 0;font-size:21px;font-weight:700;color:#103826;line-height:1.3;">
                                {{ $greetingText }}
                            </h1>

                            @foreach($introLines as $line)
                                <p style="margin:0 0 16px 0;font-size:15px;line-height:1.65;color:#44403c;">
                                    {{ $line }}
                                </p>
                            @endforeach

                            @if(count($details) > 0)
                                <!-- Structured Summary Card -->
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0 22px 0;background-color:#faf8f3;border:1px solid #e6e0d3;border-radius:12px;overflow:hidden;">
                                    @foreach($details as $label => $value)
                                        <tr>
                                            <td style="padding:11px 16px;font-size:13px;font-weight:600;color:#78716c;border-bottom:{{ $loop->last ? 'none' : '1px solid #ece7dc' }};width:42%;">
                                                {{ $label }}
                                            </td>
                                            <td align="right" style="padding:11px 16px;font-size:14px;font-weight:700;color:#1c1a16;border-bottom:{{ $loop->last ? 'none' : '1px solid #ece7dc' }};">
                                                {{ $value }}
                                            </td>
                                        </tr>
                                    @endforeach
                                </table>
                            @endif

                            @if(! empty($callout))
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px 0;">
                                    <tr>
                                        <td style="background-color:{{ $palette['bg'] }};border-left:3px solid {{ $palette['btn'] }};border-radius:0 8px 8px 0;padding:12px 16px;font-size:13px;line-height:1.6;color:{{ $palette['text'] }};">
                                            {{ $callout }}
                                        </td>
                                    </tr>
                                </table>
                            @endif

                            @if(! empty($actionText) && ! empty($actionUrl))
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0 22px 0;">
                                    <tr>
                                        <td align="center">
                                            <a href="{{ $actionUrl }}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:{{ $palette['btn'] }};color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;padding:13px 26px;border-radius:10px;letter-spacing:0.01em;">
                                                {{ $actionText }}
                                            </a>
                                        </td>
                                    </tr>
                                </table>
                            @endif

                            @foreach($outroLines as $line)
                                <p style="margin:0 0 10px 0;font-size:13px;line-height:1.6;color:#78716c;">
                                    {{ $line }}
                                </p>
                            @endforeach
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color:#faf8f3;border-top:1px solid #ece7dc;padding:20px 32px;text-align:center;">
                            <div style="font-size:12px;font-weight:600;color:#14532d;margin-bottom:4px;">
                                {{ $footerOffice }}
                            </div>
                            <div style="font-size:11px;color:#78716c;line-height:1.5;">
                                LGU Basista, Pangasinan &middot; Stall Rental &amp; Payment Monitoring System<br>
                                &copy; {{ date('Y') }} Municipality of Basista. All rights reserved.
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
