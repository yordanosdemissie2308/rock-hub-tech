import type { CollectionConfig, Access } from 'payload'

const adminOnly: Access = ({ req }) => req.user?.collection === 'admins'

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  admin: {
    useAsTitle: 'name',
    group: 'Business',
    defaultColumns: ['name', 'subject', 'organization', 'service', 'status', 'createdAt'],
  },
  access: {
    create: ({ req }) => req.context.verifiedInquiry === true,
    read: adminOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (!data) return data
        for (const field of ['name', 'email', 'phone', 'organization', 'subject', 'message']) {
          if (typeof data[field] === 'string') data[field] = data[field].trim()
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true, minLength: 2, maxLength: 100 },
    {
      name: 'email',
      type: 'email',
      required: true,
      validate: (value: unknown) =>
        (typeof value === 'string' &&
          value.length <= 254 &&
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) ||
        'Please enter a valid email address.',
    },
    { name: 'phone', type: 'text', maxLength: 30 },
    { name: 'organization', type: 'text', required: true, minLength: 2, maxLength: 150 },
    { name: 'subject', type: 'text', minLength: 3, maxLength: 160 },
    {
      name: 'service',
      type: 'select',
      required: true,
      options: [
        'Custom Software Development',
        'Web Application Development',
        'Mobile Application Development',
        'Enterprise Software Solutions',
        'AI & Intelligent Automation',
        'UI/UX Design',
        'Cloud Solutions & Infrastructure',
        'Database & API Development',
        'IT Consulting & Digital Transformation',
        'Software Maintenance & Support',
        'Partnership Inquiry',
        'Other / Not sure yet',
        'General Inquiry',
        'Business Partnership',
        'Investment',
        'Technology Collaboration',
        'Media and Press',
        'Other',
      ],
    },
    { name: 'message', type: 'textarea', required: true, minLength: 30, maxLength: 5000 },
    {
      name: 'consent',
      type: 'checkbox',
      required: true,
      validate: (value: unknown) => value === true || 'Consent is required to submit an inquiry.',
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      required: true,
      options: ['new', 'reviewing', 'responded', 'closed'],
      access: { create: () => false, update: ({ req }) => req.user?.collection === 'admins' },
      admin: { position: 'sidebar' },
    },
  ],
}
