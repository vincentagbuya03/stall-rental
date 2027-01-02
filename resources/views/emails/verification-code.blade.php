<x-mail::message>
# Hello {{ $name }},

Use this code to verify your email address and finish creating your account:

<x-mail::panel>
## {{ $code }}
</x-mail::panel>

This code expires in {{ $expiresInMinutes }} minutes. If you did not sign up, you can ignore this email.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
