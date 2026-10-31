import { useEffect, useState } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { parseHash, type Route } from '@/lib/router';
import { LandingPage } from '@/pages/LandingPage';
import { AuthPage } from '@/pages/AuthPage';
import { FacilitiesPage } from '@/pages/FacilitiesPage';
import { FacilityDetailPage } from '@/pages/FacilityDetailPage';
import { ComparePage } from '@/pages/ComparePage';
import { BookSlotPage } from '@/pages/BookSlotPage';
import { BookingTicketPage } from '@/pages/BookingTicketPage';
import { MyBookingsPage } from '@/pages/MyBookingsPage';
import { RegisterFacilityPage } from '@/pages/RegisterFacilityPage';
import { FacilityDashboardPage } from '@/pages/FacilityDashboardPage';

function App() {
  const [route, setRoute] = useState<Route>(parseHash());

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  const isAuthPage = route.name === 'auth';

  let page: React.ReactNode;
  switch (route.name) {
    case 'home':
      page = <LandingPage />;
      break;
    case 'auth':
      page = <AuthPage route={route} />;
      break;
    case 'facilities':
      page = <FacilitiesPage />;
      break;
    case 'facility':
      page = <FacilityDetailPage facilityId={route.id} />;
      break;
    case 'compare':
      page = <ComparePage ids={route.ids} />;
      break;
    case 'book':
      page = <BookSlotPage doctorId={route.doctorId} facilityId={route.facilityId} />;
      break;
    case 'ticket':
      page = <BookingTicketPage bookingId={route.bookingId} />;
      break;
    case 'my-bookings':
      page = <MyBookingsPage />;
      break;
    case 'register-facility':
      page = <RegisterFacilityPage />;
      break;
    case 'facility-dashboard':
      page = <FacilityDashboardPage />;
      break;
    default:
      page = <LandingPage />;
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-white dark:bg-gray-950 transition-colors duration-300">
          {!isAuthPage && <Navbar />}
          <main className="flex-1">{page}</main>
          {!isAuthPage && <Footer />}
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
