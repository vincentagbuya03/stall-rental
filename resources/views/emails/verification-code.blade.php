<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verify Your Email — Basista Public Market</title>
</head>
<body style="margin:0;padding:0;background-color:#f6f4ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:#1c1a16;-webkit-font-smoothing:antialiased;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f6f4ee;padding:32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e6e0d3;box-shadow:0 4px 20px rgba(16,56,38,0.08);">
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
                        <td style="padding:36px 32px 28px 32px;">
                            <div style="display:inline-block;background-color:#eef7f1;color:#14532d;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;padding:6px 12px;border-radius:999px;border:1px solid #d5ecdd;margin-bottom:20px;">
                                &#9679;&nbsp; Email Verification
                            </div>

                            <h1 style="margin:0 0 12px 0;font-size:22px;font-weight:700;color:#103826;line-height:1.3;">
                                Hello {{ $name }},
                            </h1>

                            <p style="margin:0 0 24px 0;font-size:15px;line-height:1.65;color:#44403c;">
                                Welcome to the <strong>Basista Public Market Stall Rental &amp; Payment Monitoring Portal</strong>. Enter the 6-digit verification code below to confirm your email address and activate your vendor account.
                            </p>

                            <!-- Verification Code Box -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;">
                                <tr>
                                    <td align="center" style="background-color:#eef7f1;border:1.5px dashed #7dbd99;border-radius:12px;padding:24px 16px;">
                                        <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#1f6a45;margin-bottom:8px;">
                                            Your Verification Code
                                        </div>
                                        <div style="font-family:'Courier New',Courier,monospace;font-size:36px;font-weight:800;letter-spacing:10px;color:#103826;line-height:1.2;padding-left:10px;">
                                            {{ $code }}
                                        </div>
                                    </td>
                                </tr>
                            </table>

                            <!-- Expiry Notice -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;">
                                <tr>
                                    <td style="background-color:#fffbeb;border-left:3px solid #f5b82e;border-radius:0 8px 8px 0;padding:12px 16px;font-size:13px;line-height:1.55;color:#78350f;">
                                        <strong>Valid for {{ $expiresInMinutes }} minutes.</strong> For your security, never share this code with anyone — MEEDO staff will never ask for it.
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0;font-size:13px;line-height:1.6;color:#78716c;">
                                If you did not sign up for a vendor account on the Basista Public Market Portal, you can safely ignore this email.
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color:#faf8f3;border-top:1px solid #ece7dc;padding:20px 32px;text-align:center;">
                            <div style="font-size:12px;font-weight:600;color:#14532d;margin-bottom:4px;">
                                Market Enterprise &amp; Economic Development Office (MEEDO)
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
