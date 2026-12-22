import { site, whatsappLink } from '../../data/site';
import { WhatsApp } from '../Icons';

export default function WhatsAppFab() {
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      className="group fixed bottom-5 right-5 z-40 hidden sm:flex items-center gap-0 overflow-hidden rounded-sm bg-teal py-3 pl-3 pr-3 text-white shadow-lift transition-all duration-300 ease-soft hover:pr-4"
      aria-label={`Chat on WhatsApp ${site.whatsapp.display}`}
    >
      <span className="pulse-dot relative flex h-6 w-6 items-center justify-center">
        <WhatsApp className="h-5 w-5" />
      </span>
      <span className="ml-2 max-w-0 overflow-hidden whitespace-nowrap text-[13px] font-medium transition-all duration-300 ease-soft group-hover:max-w-[150px]">
        Chat on WhatsApp
      </span>
    </a>
  );
}
