import ContactForm from '@plone/volto/components/theme/ContactForm/ContactForm';
import React from 'react';
import { Redirect } from 'react-router-dom';

const contactFormNonContentRoute = /\/fale-conosco\/?$/;

const LegacyContactFormRedirect = () =>
  React.createElement(Redirect, {
    to: '/fale-conosco',
  });

const configureContactForm = (config) => {
  config.settings.nonContentRoutes = [
    ...config.settings.nonContentRoutes,
    contactFormNonContentRoute,
  ];
  config.settings.nonContentRoutesPublic = [
    ...config.settings.nonContentRoutesPublic,
    contactFormNonContentRoute,
  ];

  config.addonRoutes = [
    ...(config.addonRoutes || []),
    {
      path: '/fale-conosco',
      exact: true,
      component: ContactForm,
    },
    {
      path: '/contact-form',
      exact: true,
      component: LegacyContactFormRedirect,
    },
  ];

  return config;
};

export default configureContactForm;
