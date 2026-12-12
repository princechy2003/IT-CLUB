import { getTransporter } from '../config/mailer.js';

// Email chrome follows the website: mint canvas, white card, green header and
// an orange call to action.
const layout = (title, bodyHtml, cta) => `
  <div style="background:#F4FAF6;padding:32px;font-family:Segoe UI,Helvetica,Arial,sans-serif">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #E2EFE7;border-radius:16px;overflow:hidden">
      <div style="padding:22px 28px;border-bottom:1px solid #E2EFE7">
        <span style="color:#0B4E33;font-size:18px;font-weight:700;letter-spacing:.5px">KITC</span>
        <span style="color:#5E7D6B;font-size:12px;margin-left:8px">Kasturi IT Club</span>
      </div>
      <div style="padding:28px;color:#2F5C49;font-size:14px;line-height:1.65">
        <h1 style="color:#0B4E33;font-size:20px;margin:0 0 16px">${title}</h1>
        ${bodyHtml}
        ${cta
          ? `<a href="${cta.url}" style="display:inline-block;margin-top:20px;background:#EA580C;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600">${cta.label}</a>`
          : ''
        }
      </div>
      <div style="padding:18px 28px;border-top:1px solid #E2EFE7;color:#5E7D6B;font-size:11px">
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
       <p style="color:#5E7D6B">Club tagline: <strong style="color:#006837">Code. Create. Conquer.</strong></p>`,
      { url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/hackfest`, label: 'Explore KITC Hackfest' }
    ),
  });

export const sendResetPasswordEmail = (user, resetUrl) =>
  sendEmail({
    to: user.email,
    subject: 'Reset your password — KITC',
    html: layout(
      'Reset your password',
      `<p>Hi ${user.name.split(' ')[0]},</p>
       <p>We received a request to reset the password for your KITC account.</p>
       <p>Click the button below to choose a new password. The link works for one hour.</p>
       <p style="color:#5E7D6B;margin-top:20px;">If you didn't request this, please ignore this email or contact <a href="mailto:kitc@kasturicollege.com" style="color:#006837">the club organisers</a>.</p>`,
      { url: resetUrl, label: 'Reset my password' }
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
       <p>Team code: <strong style="color:#006837">${team.inviteCode}</strong><br/>
       Members registered: <strong>${team.members.length}</strong></p>
       <p style="color:#5E7D6B">Keep this code safe — share it only with teammates who should join.</p>`,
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
       <p style="color:#5E7D6B">You can update your submission until the deadline.</p>`,
      { url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard/submit`, label: 'View submission' }
    ),
  });

export const sendEventRegistrationEmail = (person, event) =>
  sendEmail({
    to: person.email,
    subject: `You are registered — ${event.title}`,
    html: layout(
      'Your seat is booked',
      `<p>Hi ${person.name.split(' ')[0]},</p>
       <p>Your registration for <strong>${event.title}</strong> is confirmed.</p>
       <p><strong>When:</strong> ${new Date(event.start_at).toUTCString()}<br/>
       <strong>Where:</strong> ${event.venue || 'To be announced'}</p>
       <p style="color:#5E7D6B">Bring your student ID. Reply to this email if you can no longer attend so we can free the seat.</p>`,
      { url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/events/${event.slug}`, label: 'View event details' }
    ),
    text: `Hi ${person.name},

Your registration for ${event.title} is confirmed.
When: ${event.start_at}
Where: ${event.venue || 'To be announced'}`,
  });

/** Shared shell for newsletter campaigns, with an unsubscribe link. */
export const newsletterHtml = ({ subject, message, unsubscribeUrl }) =>
  layout(
    subject,
    `<div style="white-space:pre-line">${String(message)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')}</div>
     <p style="color:#5E7D6B;font-size:12px;margin-top:24px">You get this email because you subscribed on the KITC website.
     <a href="${unsubscribeUrl}" style="color:#006837">Unsubscribe</a>.</p>`
  );

export const sendNewsletterEmail = ({ to, subject, message, unsubscribeUrl }) =>
  sendEmail({
    to,
    subject,
    html: newsletterHtml({ subject, message, unsubscribeUrl }),
    text: `${message}\n\nUnsubscribe: ${unsubscribeUrl}`,
  });

export default sendEmail;
