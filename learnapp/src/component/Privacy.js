import React from 'react';
import LegalLayout from '../screens/LegalLayout';

// Template only. Replace the [bracketed] items, check every statement matches what your app really does,
// and have a lawyer review it before you rely on it.
const EMAIL = 'info@sneaksmart.com';

const sections = [
    {
        id: 'overview',
        heading: 'Overview',
        body: [
            'This policy explains what information Sneak Smart collects, how we use it, and the choices you have. By using the platform you agree to the practices described here.',
        ],
    },
    {
        id: 'collect',
        heading: 'Information we collect',
        body: [
            'When you sign up and use Sneak Smart, we collect:',
            [
                'account details you give us: your name, email address, password, username, age and the short "about me" text',
                'your learning activity: the courses and topics you open and the progress you make',
                'details you send us when you contact us, such as your message and the course you asked about',
                'basic technical data, such as your browser and device type, to keep the platform working',
            ],
        ],
    },
    {
        id: 'use',
        heading: 'How we use your information',
        body: [
            [
                'to create your account and log you in',
                'to show your courses and track your progress',
                'to reply to your messages and help you with purchases',
                'to improve and secure the platform and prevent misuse',
                'to send important service messages, such as changes to these policies',
            ],
            'We do not sell your personal information.',
        ],
    },
    {
        id: 'storage',
        heading: 'Cookies and local storage',
        body: [
            'After you log in, we keep a login token and some basic account details in your browser\'s local storage so you stay signed in. Logging out clears this information.',
            'We use [add any analytics or cookie tools you use, or say we use none].',
        ],
    },
    {
        id: 'sharing',
        heading: 'Who we share information with',
        body: [
            'We share information only when needed to run the platform, for example with hosting and email providers that work for us, or when the law requires it. Instructors can see [describe what instructors can see about learners, if anything].',
        ],
    },
    {
        id: 'security',
        heading: 'Keeping your information safe',
        body: [
            'We take reasonable steps to protect your information from loss and unauthorized access. No system is completely secure, so please use a strong, unique password and keep it private.',
        ],
    },
    {
        id: 'retention',
        heading: 'How long we keep it',
        body: [
            'We keep your information for as long as your account is active, and for a reasonable time afterward where needed for legal or record-keeping reasons. When you ask us to delete your account, we remove or anonymize your personal information.',
        ],
    },
    {
        id: 'rights',
        heading: 'Your choices',
        body: [
            'You can ask us to:',
            [
                'show you the information we hold about you',
                'correct information that is wrong',
                'delete your account and personal information',
            ],
            `To make a request, email ${EMAIL}.`,
        ],
    },
    {
        id: 'children',
        heading: 'Children',
        body: [
            'Sneak Smart is not meant for children under [minimum age, for example 13]. If you believe a child has given us information without permission, contact us and we will delete it.',
        ],
    },
    {
        id: 'changes',
        heading: 'Changes to this policy',
        body: ['If we change this policy, we will update the date at the top of this page.'],
    },
    {
        id: 'contact',
        heading: 'Contact us',
        body: [`Questions about this policy? Email us at ${EMAIL}.`],
    },
];

export default function Privacy() {
    return (
        <LegalLayout
            title="Privacy Policy"
            updated="December 2, 2026"
            intro="Your privacy matters. This page explains what we collect, why we collect it, and how you can control it."
            sections={sections}
        />
    );
}