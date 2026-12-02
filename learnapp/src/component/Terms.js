import React from 'react';
import LegalLayout from '../screens/LegalLayout';

// Template only. Replace the [bracketed] items and have a lawyer review it before you rely on it.
const EMAIL = 'info@sneaksmart.com';

const sections = [
    {
        id: 'acceptance',
        heading: 'Accepting these terms',
        body: [
            'By creating an account or using Sneak Smart, you agree to these Terms & Conditions. If you do not agree, please do not use the platform.',
            'We may update these terms from time to time. If we make an important change, we will update the date at the top of this page. Using Sneak Smart after a change means you accept the new terms.',
        ],
    },
    {
        id: 'platform',
        heading: 'What Sneak Smart is',
        body: [
            'Sneak Smart is a learning platform where instructors publish topic-by-topic classes and learners follow them and track their progress.',
            'Some courses are open to view and others are marked as coming soon. We may add, change or remove courses and features at any time.',
        ],
    },
    {
        id: 'accounts',
        heading: 'Your account',
        body: [
            'To use most features you need an account. You agree to:',
            [
                'give accurate information when you sign up and keep it up to date',
                'keep your password private and not share your account with anyone else',
                'tell us straight away if you think someone else has used your account',
                'be at least [minimum age, for example 13] years old, or have a parent or guardian\'s permission',
            ],
            'You are responsible for everything that happens under your account.',
        ],
    },
    {
        id: 'learners-instructors',
        heading: 'Learners and instructors',
        body: [
            'Learners may use course content for their own personal learning. Instructors are responsible for the accuracy and legality of the content they publish and must have the right to publish it.',
            'We do not guarantee any particular result, grade, job or certification from completing a course.',
        ],
    },
    {
        id: 'purchases',
        heading: 'Paid courses and payments',
        body: [
            'Some courses are paid. When you choose Buy now, you are taken to our contact page and we will agree the details of your purchase with you directly.',
            'Prices are shown in [currency, for example Indian rupees] and may change before you complete a purchase. Refunds, if any, are handled as agreed at the time of purchase: [add your refund policy].',
            'Locked classes are unlocked only after your purchase has been confirmed.',
        ],
    },
    {
        id: 'conduct',
        heading: 'How you may use the platform',
        body: [
            'You agree not to:',
            [
                'copy, resell or share paid course content without our written permission',
                'try to bypass locks, access content you have not paid for, or break the security of the platform',
                'upload anything unlawful, harmful, misleading or that infringes someone else\'s rights',
                'harass other users or use the platform to send spam',
            ],
            'We may suspend or close accounts that break these rules.',
        ],
    },
    {
        id: 'ip',
        heading: 'Ownership of content',
        body: [
            'The Sneak Smart name, logo, design and platform belong to us. Course content belongs to us or to the instructor who created it.',
            'Buying a course gives you a personal, non-transferable right to view it. It does not give you ownership of the content.',
        ],
    },
    {
        id: 'liability',
        heading: 'Availability and liability',
        body: [
            'We work to keep Sneak Smart running, but we cannot promise it will always be available or free of errors.',
            'To the fullest extent allowed by law, Sneak Smart is not liable for indirect or consequential losses arising from your use of the platform. Nothing in these terms limits any rights you have that cannot be limited by law.',
        ],
    },
    {
        id: 'ending',
        heading: 'Ending your use',
        body: [
            'You can stop using Sneak Smart at any time and ask us to delete your account. We can suspend or close your account if you break these terms.',
        ],
    },
    {
        id: 'law',
        heading: 'Governing law',
        body: [
            'These terms are governed by the laws of [your country or state, for example India]. Disputes will be handled by the courts of [your city or jurisdiction].',
        ],
    },
    {
        id: 'contact',
        heading: 'Contact us',
        body: [`If you have questions about these terms, email us at ${EMAIL}.`],
    },
];

export default function Terms() {
    return (
        <LegalLayout
            title="Terms & Conditions"
            updated="December 2, 2026"
            intro="Please read these terms before using Sneak Smart. They explain what you can expect from us and what we expect from you."
            sections={sections}
        />
    );
}