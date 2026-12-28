import siteConfigJson from '@/data/site-config.json';

export const siteConfig = siteConfigJson;

export const hasConfiguredPhone =
  siteConfig.contact.configured && Boolean(siteConfig.contact.phoneHref);

export const hasConfiguredWhatsApp =
  siteConfig.contact.configured && Boolean(siteConfig.contact.whatsappNumber);

export const hasConfiguredEmail =
  siteConfig.contact.configured && Boolean(siteConfig.contact.email);
