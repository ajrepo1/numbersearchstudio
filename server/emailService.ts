import { Resend } from 'resend';

export interface WelcomeEmailParams {
  name: string;
  email: string;
  password: string;
  appUrl: string;
}

export async function sendWelcomeEmail(params: WelcomeEmailParams): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const { name, email, password, appUrl } = params;

  const subject = "Welcome to Number Search Studio";
  const bodyText = `Hello ${name}

Thank you for your purchase.

Your account has been created.

Login URL:
${appUrl}

Email:
${email}

Temporary Password:
${password}

Book Credits:
100

Please log in and change your password after your first login.`;

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background-color: #f8fafc; border-radius: 16px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #0f172a; margin-bottom: 8px;">Welcome to Number Search Studio</h1>
        <p style="color: #64748b; font-size: 14px;">Your KDP Puzzle Book Creator Account is Ready</p>
      </div>
      
      <div style="background-color: #ffffff; padding: 24px; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 20px;">
        <p style="font-size: 16px; color: #334155;">Hello <strong>${name}</strong>,</p>
        <p style="color: #475569; font-size: 14px; line-height: 1.6;">
          Thank you for your purchase! Your account has been automatically provisioned with <strong>100 Book Credits</strong>.
        </p>
        
        <div style="background-color: #f1f5f9; padding: 16px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 4px 0; font-size: 13px; color: #475569;"><strong>Login URL:</strong> <a href="${appUrl}" style="color: #2563eb;">${appUrl}</a></p>
          <p style="margin: 4px 0; font-size: 13px; color: #475569;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 4px 0; font-size: 13px; color: #475569;"><strong>Temporary Password:</strong> <code style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px; font-weight: bold;">${password}</code></p>
          <p style="margin: 4px 0; font-size: 13px; color: #475569;"><strong>Book Credits:</strong> 100</p>
        </div>

        <p style="color: #059669; font-size: 13px; font-weight: bold;">
           Please log in and change your password after your first login.
        </p>
      </div>

      <div style="text-align: center; font-size: 12px; color: #94a3b8;">
        <p>Number Search Studio &bull; KDP Interior Publisher Engine</p>
      </div>
    </div>
  `;

  console.log("================ WELCOME EMAIL DISPATCH ================");
  console.log(`TO: ${email}`);
  console.log(`SUBJECT: ${subject}`);
  console.log(bodyText);
  console.log("========================================================");

  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    try {
      const resend = new Resend(resendApiKey);
      const data = await resend.emails.send({
        from: 'Number Search Studio <no-reply@numbersearchstudio.com>',
        to: [email],
        subject: subject,
        text: bodyText,
        html: htmlBody
      });
      return { success: true, messageId: data.data?.id };
    } catch (err: any) {
      console.error('Resend email error:', err);
      return { success: false, error: err.message || 'Resend error' };
    }
  }

  // If RESEND_API_KEY is not set, email was logged to server output and systemLogs
  return { success: true, messageId: `logged_console_${Date.now()}` };
}
