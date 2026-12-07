// utils/mailer.js
// Sends the enquiry emails with Resend. Runs on the BACKEND only: the API key must never reach React.
const { Resend } = require('resend');

// Created on first use, so it works even if dotenv is loaded after this file is required
let client;
const getClient = () => (client ??= process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null);

// Everything the visitor typed is untrusted: escape it before putting it in HTML
const esc = (s = '') =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function sendEnquiryEmails(enquiry) {
    const resend = getClient();
    const from = process.env.CONTACT_FROM_EMAIL; // e.g. Sneak Smart <hello@yourdomain.com>
    const to = (process.env.CONTACT_TO_EMAIL || '').split(',').map((s) => s.trim()).filter(Boolean);

    if (!resend || !from || !to.length) {
        console.warn('Enquiry email skipped: set RESEND_API_KEY, CONTACT_FROM_EMAIL and CONTACT_TO_EMAIL in .env');
        return;
    }

    const learner = enquiry.learnerType === 'existing' ? 'Existing learner' : 'New learner';
    const about = enquiry.about || '(nothing added)';

    // 1) Email to you / your team. Hitting "Reply" answers the learner directly.
    const { error } = await resend.emails.send({
        from,
        to,
        replyTo: enquiry.email,
        subject: `New enquiry: ${enquiry.courseName} (${learner})`,
        html: `
         <h2 style="margin:0 0 12px">New enquiry</h2>
         <table cellpadding="6" style="border-collapse:collapse">
            <tr><td><b>Name</b></td><td>${esc(enquiry.name)}</td></tr>
            <tr><td><b>Email</b></td><td>${esc(enquiry.email)}</td></tr>
            <tr><td><b>Course</b></td><td>${esc(enquiry.courseName)} (${esc(enquiry.courseCode)})</td></tr>
            <tr><td><b>Learner</b></td><td>${learner}</td></tr>
         </table>
         <p style="margin:16px 0 4px"><b>About</b></p>
         <p style="margin:0;white-space:pre-wrap">${esc(about)}</p>`,
        text: `New enquiry\n\nName: ${enquiry.name}\nEmail: ${enquiry.email}\nCourse: ${enquiry.courseName} (${enquiry.courseCode})\nLearner: ${learner}\n\nAbout:\n${about}`,
    });
    if (error) throw new Error(`Team email failed: ${error.message}`);

    // 2) Optional "we got it" email to the learner. Off by default, see the note about abuse.
    if (process.env.SEND_CONFIRMATION_EMAIL === 'true') {
        const { error: confirmError } = await resend.emails.send({
            from,
            to: [enquiry.email],
            subject: 'We received your enquiry',
            html: `<p>Hi ${esc(enquiry.name)},</p>
                <p>Thanks for your interest in <b>${esc(enquiry.courseName)}</b>. Our team will get in touch with you shortly.</p>
                <p>Sneak Smart</p>`,
            text: `Hi ${enquiry.name},\n\nThanks for your interest in ${enquiry.courseName}. Our team will get in touch with you shortly.\n\nSneak Smart`,
        });
        if (confirmError) throw new Error(`Confirmation email failed: ${confirmError.message}`);
    }
}

module.exports = { sendEnquiryEmails };