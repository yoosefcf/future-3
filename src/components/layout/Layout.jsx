import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import ScrollTopButton from './ScrollTopButton';
import WhatsAppFab from './WhatsAppFab';
import ScrollProgress from '../ScrollProgress';
import ScrollToTop from './ScrollToTop';

export default function Layout() {
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollProgress />
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">

        <div key={pathname} className="page-in">
          <Outlet />
        </div>
      </main>
      <Footer />
      <WhatsAppFab />
      <ScrollTopButton />
    </div>
  );
}
