import { IconGithubLogo, IconMailStroked1 } from '@douyinfe/semi-icons';
import { IconDiscord } from '../../common/icons.tsx';

const contactLinks = [
  {
    label: 'Discord',
    href: 'https://discord.gg/aKfWAtbJ8F',
    text: 'https://discord.gg/aKfWAtbJ8F',
    icon: <IconDiscord classname="text-black" />,
  },
  {
    label: 'GitHub',
    href: 'https://github.com/VeejaLiu/FC-Career-Top',
    text: 'VeejaLiu/FC-Career-Top',
    icon: <IconGithubLogo />,
  },
  {
    label: 'Email',
    href: 'mailto:support@fccareer.top',
    text: 'support@fccareer.top',
    icon: <IconMailStroked1 />,
  },
];

export function ContactUsComponent({ emailLabel }: { emailLabel: string }) {
  return (
    <div className="auth-contact">
      {contactLinks.map((link, index) => (
        <div key={index} className="auth-contact-row">
          <span className="font-bold">
            {link.label === 'Email' ? emailLabel : link.label}
          </span>
          <div className="flex items-center gap-2">
            {link.icon && (
              <span className="w-6 h-6 flex items-center justify-center">
                {link.icon}
              </span>
            )}
            {link.href ? (
              <a href={link.href} target="_blank" rel="noopener noreferrer">
                {link.text}
              </a>
            ) : (
              <span>{link.text}</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
