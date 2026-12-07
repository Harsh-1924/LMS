// Emails are built with tables and inline styles on purpose: that is the only layout
// that renders the same in Gmail, Outlook and phone mail apps.

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

// Palette: Warm Paper & Academic Cobalt
const C = {
  bg: '#F8F9FA',
  card: '#FFFFFF',
  line: '#E4E4E7',
  soft: '#F4F4F5',
  text: '#18181B',
  body: '#3F3F46',
  muted: '#71717A',
  blue: '#2563EB',
  green: '#10B981',
};

// Everything that comes from a user or a database goes through esc() before it enters the HTML
const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const withBreaks = (value) => esc(value).replace(/\r?\n/g, '<br>');
const safeUrl = (url) => (/^https?:\/\//i.test(String(url || '')) ? esc(url) : '');

const para = (html) =>
  `<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:1.6;color:${C.body};">${html}</p>`;

// Soft grey box with a small title and label / value rows. Each row is [label, value, multiline?]
function detailsBox(title, rows) {
  const items = rows
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(
      ([label, value, multiline]) =>
        `<tr>
          <td width="120" valign="top" style="padding:12px 16px 12px 0;border-top:1px solid ${C.line};font-family:${FONT};font-size:14px;line-height:1.5;color:${C.muted};">${esc(label)}</td>
          <td valign="top" style="padding:12px 0;border-top:1px solid ${C.line};font-family:${FONT};font-size:15px;line-height:1.5;font-weight:500;color:${C.text};">${multiline ? withBreaks(value) : esc(value)}</td>
        </tr>`
    )
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;background:${C.bg};border:1px solid ${C.line};border-radius:12px;">
    <tr><td style="padding:20px 24px 12px;">
      <p style="margin:0 0 12px;font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${C.muted};">${esc(title)}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items}</table>
    </td></tr>
  </table>`;
}

function button(label, href) {
  const url = safeUrl(href);
  if (!url) return '';
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;">
    <tr><td bgcolor="${C.blue}" style="border-radius:8px;background:${C.blue};">
      <a href="${url}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:${FONT};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px;">${esc(label)}</a>
    </td></tr>
  </table>`;
}

// Page frame: alabaster background, white card with a 1px border, logo, status label, title, footer
function layout({ title, preheader, content, tag, tagColor = C.blue }) {
  const year = new Date().getFullYear();
  const tagHtml = tag
    ? `<p style="margin:0 0 14px;font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${tagColor};">${esc(tag)}</p>`
    : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(title)}</title>
</head>
<body style="margin:0;padding:0;background:${C.bg};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.bg};">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};">
  <tr><td align="center" style="padding:32px 12px;">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;">
      <tr><td style="padding:0 4px 20px;">
        <table role="presentation" cellpadding="0" cellspacing="0">
          <tr>
            <td width="32" height="32" align="center" bgcolor="${C.blue}" style="width:32px;height:32px;border-radius:8px;background:${C.blue};font-family:${FONT};font-size:13px;font-weight:800;letter-spacing:-0.3px;color:#ffffff;">SS</td>
            <td style="padding-left:10px;font-family:${FONT};font-size:18px;font-weight:700;letter-spacing:-0.3px;color:${C.text};">Sneak Smart</td>
          </tr>
        </table>
      </td></tr>
      <tr><td style="background:${C.card};border:1px solid ${C.line};border-radius:12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr><td style="padding:36px 32px 0;">
            ${tagHtml}
            <h1 style="margin:0;font-family:${FONT};font-size:26px;line-height:1.25;font-weight:700;letter-spacing:-0.5px;color:${C.text};">${esc(title)}</h1>
          </td></tr>
          <tr><td style="padding:20px 32px 32px;">
            ${content}
          </td></tr>
        </table>
      </td></tr>
      <tr><td align="center" style="padding:20px 12px 0;">
        <p style="margin:0;font-family:${FONT};font-size:13px;line-height:1.5;color:${C.muted};">Copyright &copy; ${year} Sneak Smart. All rights reserved.</p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

async function sendMail({ to, subject, text, html }) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL || process.env.GMAIL_USER;
  if (!apiKey || !senderEmail || !to) return false;

  const recipients = (Array.isArray(to) ? to : [to]).map((email) => ({ email }));

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'Sneak Smart', email: senderEmail },
        to: recipients,
        subject,
        textContent: text,
        ...(html ? { htmlContent: html } : {}),
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Brevo email failed:', res.status, errText);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Email send failed:', err.message);
    return false;
  }
}

async function sendNewOrderEmail({ name, email, phone, message, courseName, courseCode }) {
  const to = process.env.CONTACT_TO_EMAIL || process.env.BREVO_SENDER_EMAIL || process.env.GMAIL_USER;
  const html = layout({
    title: 'New course request',
    tag: 'New request',
    tagColor: C.blue,
    preheader: `${name || 'Someone'} asked for ${courseName}`,
    content:
      para('Someone has just asked for access to a course. Here are their details.') +
      detailsBox('Request details', [
        ['Course', `${courseName} (${courseCode})`],
        ['Name', name],
        ['Email', email],
        ['Phone', phone || '-'],
        ['Message', message || '-', true],
      ]) +
      para('Reply to this person to approve the request and send them their account link.'),
  });
  return sendMail({
    to,
    subject: `New course request: ${courseName} (${courseCode})`,
    text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || '-'}\nMessage: ${message || '-'}`,
    html,
  });
}

async function sendSetPasswordEmail({ to, name, courseName, link }) {
  const primaryEmail = Array.isArray(to) ? to[0] : to;
  const url = safeUrl(link);
  const html = layout({
    title: 'Approved! Your account is ready',
    tag: 'Approved',
    tagColor: C.green,
    preheader: `Set your password to start ${courseName}`,
    content:
      para(`Hi ${esc(name || 'there')},`) +
      para(`Your request for <strong style="color:${C.text};">${esc(courseName)}</strong> has been approved. Set your password to create your account and start learning.`) +
      detailsBox('Account details', [
        ['Course', courseName],
        ['Username', primaryEmail],
        ['Link valid for', '48 hours'],
      ]) +
      button('Set your password', link) +
      (url
        ? `<p style="margin:0 0 20px;font-family:${FONT};font-size:13px;line-height:1.6;color:${C.muted};">If the button does not work, copy and paste this link into your browser:<br><a href="${url}" style="color:${C.blue};word-break:break-all;">${url}</a></p>`
        : '') +
      para(`See you inside!<br><strong style="color:${C.text};">Team Sneak Smart</strong>`),
  });
  return sendMail({
    to,
    subject: `Your Sneak Smart account for ${courseName}`,
    text: `Hi ${name || 'there'},\n\nYour request for ${courseName} has been approved.\nSet your password here (valid for 48 hours):\n${link}\n\nYour username is: ${primaryEmail}`,
    html,
  });
}

async function sendCourseAddedEmail({ to, name, courseName }) {
  // Set APP_URL in .env (for example https://yoursite.com) to show a "Log in" button
  const appUrl = (process.env.APP_URL || '').replace(/\/+$/, '');
  const html = layout({
    title: 'New course added!',
    tag: 'Course added',
    tagColor: C.green,
    preheader: `${courseName} is now in your account`,
    content:
      para(`Hi ${esc(name || 'there')},`) +
      para(`<strong style="color:${C.text};">${esc(courseName)}</strong> has been added to your account. Log in to start learning.`) +
      detailsBox('Course details', [['Course', courseName]]) +
      (appUrl ? button('Log in to start learning', `${appUrl}/login`) : '') +
      para(`Happy learning!<br><strong style="color:${C.text};">Team Sneak Smart</strong>`),
  });
  return sendMail({
    to,
    subject: `${courseName} added to your Sneak Smart account`,
    text: `Hi ${name || 'there'},\n\n${courseName} has been added to your account. Log in to start learning.`,
    html,
  });
}

module.exports = { sendNewOrderEmail, sendSetPasswordEmail, sendCourseAddedEmail };