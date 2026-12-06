import { Link } from 'react-router-dom';
import Seo from '../../components/common/Seo';
import { useSettings } from '../../store/settingsStore';

const Page = ({ title, children }) => (<div className="container-x max-w-3xl py-14"><Seo title={title} description={`${title} at Cozy Club.`} /><h1 className="text-4xl">{title}</h1><div className="mt-6 space-y-4 text-espresso/80 leading-relaxed">{children}</div></div>);

export const About = () => { const s = useSettings((x) => x.s); return <Page title="About us"><p>{s.brandStory || 'Cozy Club is a small boutique for everyday clothing and handmade pieces.'}</p><p>Every item is chosen or made with care. Orders are handled personally over WhatsApp, so you can ask questions before you buy.</p></Page>; };
export const Contact = () => { const s = useSettings((x) => x.s); return <Page title="Contact"><p>The fastest way to reach us is WhatsApp.</p>{s.whatsappNumber && <a className="btn-primary" href={`https://wa.me/${s.whatsappNumber}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>}<ul className="space-y-1 text-sm">{s.contactEmail && <li>Email: {s.contactEmail}</li>}{s.contactPhone && <li>Phone: {s.contactPhone}</li>}{s.storeAddress && <li>Address: {s.storeAddress}</li>}</ul></Page>; };
// NOTE: the three policy pages below are placeholders. Have them reviewed/replaced with your real policies before launch.
export const Privacy = () => <Page title="Privacy policy"><p>We collect your name, phone number and delivery address only to process your order inquiry. We do not collect payment details on this website. [Replace with your final privacy policy.]</p></Page>;
export const Terms = () => <Page title="Terms and conditions"><p>Orders placed through this website are inquiries until confirmed by us on WhatsApp. Prices, availability and delivery charges are confirmed during that conversation. [Replace with your final terms.]</p></Page>;
export const Shipping = () => { const s = useSettings((x) => x.s); return <Page title="Shipping and returns"><p>{s.deliveryInfo}</p><p>[Add your return and exchange policy here.]</p></Page>; };
export const NotFound = () => (<div className="container-x py-28 text-center"><h1 className="text-4xl">Page not found</h1><p className="mt-2 text-espresso/60">That page doesn’t exist.</p><Link to="/" className="btn-primary mt-6">Go home</Link></div>);
