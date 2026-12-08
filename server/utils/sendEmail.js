import { getTransporter } from '../config/mailer.js';

const layout = (title, bodyHtml, cta) => `
  <div style="background:#0a0a0f;padding:32px;font-family:Segoe UI,Helvetica,Arial,sans-serif">
    <div style="max-width:560px;margin:0 auto;background:#12121a;border:1px solid #26263a;border-radius:16px;overflow:hidden">
      <div style="padding:24px 28px;border-bottom:1px solid #26263a">
        <span style="color:#ffffff;font-size:18px;font-weight:700;letter-spacing:.5px">KITC</span>
        <span style="color:#8b8ba7;font-size:12px;margin-left:8px">Kasturi IT Club</span>
      </div>
      <div style="padding:28px;color:#d7d7e6;font-size:14px;line-height:1.65">
        <h1 style="color:#fff;font-size:20px;margin:0 0 16px">${title}</h1>
        ${bodyHtml}
        ${cta
          ? `<a href="${cta.url}" style="display:inline-block;margin-top:20px;background:#7c3aed;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600">${cta.label}</a>`
          : ''
        }
      </div>
      <div style="padding:18px 28px;border-top:1px solid #26263a;color:#6f6f8a;font-size:11px">
        KITC — Kasturi IT Club · Kasturi College, Itahari, Nepal · Code. Create. Conquer.
      </div>
    </div>
  </div>
`;

export const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = getTransporter();

  if (!transporter) {
    console.log(`[mailer:dev] → ${to} | ${subject}`);
    return { preview: true };
  }

  return transporter.sendMail({
    from: process.env.MAIL_FROM || 'KITC <no-reply@kitc.kasturicollege.com>',
    to,
    subject,
    html,
    text,
  });
};

export const sendWelcomeEmail = (user) =>
  sendEmail({
    to: user.email,
    subject: 'Welcome to KITC — Kasturi IT Club',
    html: layout(
      `Welcome aboard, ${user.name.split(' ')[0]}!`,
      `<p>Your KITC account is live. You can now register for events, form a team for the flagship hackathon and submit your project.</p>
       <p style="color:#8b8ba7">Tagline of the club: <strong style="color:#a78bfa">Code. Create. Conquer.</strong></p>`,
      { url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/hackfest`, label: 'Explore KITC Hackfest' }
    ),
  });

export const sendResetPasswordEmail = (user, resetUrl) =>
  sendEmail({
    to: user.email,
    subject: 'Reset your password — KITC Hackfest',
    html: layout(
      'Reset your password',
      `<p>Hi ${user.name.split(' ')[0]},</p>
       <p>We received a request to reset the password for your KITC account.</p>
       <p>Click the button below to choose a new password.</p>
       <a href="${resetUrl}" style="display:inline-block;margin-top:20px;background:#7c3aed;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600">Reset my password</a>
       <p style="color:#8b8ba7;margin-top:20px;">If you didn't request this, please ignore this email or contact <a href="mailto:kitc@kasturicollege.com">the club organisers</a>.</p>`,
      {}
    ),
    text: `Hi ${user.name},

We received a request to reset the password for your KITC account.

Click this link to choose a new password: ${resetUrl}

If you didn't request this, please ignore this email or contact the club organisers.`,
  });

export const sendTeamRegistrationEmail = (user, team, hackathon) =>
  sendEmail({
    to: user.email,
    subject: `${hackathon.name} — team "${team.name}" registered`,
    html: layout(
      'Team registration received',
      `<p>Hi ${user.name.split(' ')[0]},</p>
       <p>Your team <strong>${team.name}</strong> is registered for <strong>${hackathon.name}</strong> in the <strong>${team.track}</strong> track.</p>
       <p>Team code: <strong style="color:#a78bfa">${team.inviteCode}</strong><br/>
       Members registered: <strong>${team.members.length}</strong></p>
       <p style="color:#8b8ba7">Keep this code safe — share it only with teammates who should join.</p>`,
      { url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard/my-team`, label: 'Open my team' }
    ),
  });

export const sendSubmissionEmail = (user, submission, hackathon) =>
  sendEmail({
    to: user.email,
    subject: `${hackathon.name} — submission received`,
    html: layout(
      'Project submitted successfully',
      `<p>Hi ${user.name.split(' ')[0]},</p>
       <p>We received <strong>${submission.projectName}</strong> from your team. Judges will review it after the submission window closes.</p>
       <p style="color:#8b8ba7">You can update your submission until the deadline.</p>`,
      { url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard/submit`, label: 'View submission' }
    ),
  });

export default sendEmail;
