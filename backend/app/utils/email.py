import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.core.config import settings

def send_email(
    email_to: str,
    subject: str,
    html_content: str,
    text_content: str = ""
) -> None:
    """Send an email using configured SMTP settings."""
    if not settings.SMTP_HOST:
        raise ValueError("SMTP_HOST is not configured in the environment variables.")
    if not settings.EMAILS_FROM_EMAIL:
        raise ValueError("EMAILS_FROM_EMAIL is not configured in the environment variables.")
    
    message = MIMEMultipart("alternative")
    message["Subject"] = subject
    message["From"] = f"{settings.EMAILS_FROM_NAME} <{settings.EMAILS_FROM_EMAIL}>"
    message["To"] = email_to

    if text_content:
        message.attach(MIMEText(text_content, "plain"))
    message.attach(MIMEText(html_content, "html"))

    # Connect to the SMTP server
    server = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT)
    try:
        if settings.SMTP_TLS:
            server.starttls()
        if settings.SMTP_USER and settings.SMTP_PASSWORD:
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        server.sendmail(settings.EMAILS_FROM_EMAIL, email_to, message.as_string())
    finally:
        server.quit()

def send_password_reset_email(email_to: str, username: str, reset_link: str) -> None:
    """Compose and send a password reset HTML email."""
    subject = "Reset Your Quantum Community Password"
    
    html_content = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Password Reset</title>
    <style>
        body {{
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background-color: #f9fafb;
            color: #111827;
            margin: 0;
            padding: 40px 20px;
        }}
        .container {{
            max-width: 576px;
            margin: 0 auto;
            background-color: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            padding: 32px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }}
        .logo {{
            font-size: 24px;
            font-weight: bold;
            color: #2563eb;
            margin-bottom: 24px;
            text-align: center;
        }}
        h1 {{
            font-size: 20px;
            font-weight: 600;
            margin-bottom: 16px;
            color: #111827;
        }}
        p {{
            font-size: 15px;
            line-height: 24px;
            color: #4b5563;
            margin-bottom: 24px;
        }}
        .btn-container {{
            text-align: center;
            margin-bottom: 24px;
        }}
        .btn {{
            display: inline-block;
            background-color: #2563eb;
            color: #ffffff !important;
            text-decoration: none;
            font-size: 15px;
            font-weight: 500;
            padding: 12px 24px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);
        }}
        .footer {{
            font-size: 13px;
            color: #9ca3af;
            text-align: center;
            border-top: 1px solid #f3f4f6;
            padding-top: 24px;
            margin-top: 24px;
        }}
        .link-fallback {{
            word-break: break-all;
            font-size: 13px;
            color: #6b7280;
        }}
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">Quantum Community</div>
        <h1>Password Reset Request</h1>
        <p>Hello {username},</p>
        <p>We received a request to reset the password for your Quantum Community account. Click the button below to reset it. This link is valid for 15 minutes.</p>
        <div class="btn-container">
            <a href="{reset_link}" class="btn" style="color: #ffffff;">Reset Password</a>
        </div>
        <p class="link-fallback">If the button above does not work, copy and paste the following link into your browser:<br>
        <a href="{reset_link}">{reset_link}</a></p>
        <p>If you did not request a password reset, you can safely ignore this email.</p>
        <div class="footer">
            &copy; 2026 Quantum Community. All rights reserved.
        </div>
    </div>
</body>
</html>
"""
    
    text_content = f"""Hello {username},

We received a request to reset the password for your Quantum Community account. Copy and paste the following link into your browser to reset it:

{reset_link}

This link is valid for 15 minutes.

If you did not request a password reset, you can safely ignore this email.

© 2026 Quantum Community. All rights reserved.
"""
    
    send_email(
        email_to=email_to,
        subject=subject,
        html_content=html_content,
        text_content=text_content
    )
