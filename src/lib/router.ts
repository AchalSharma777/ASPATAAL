export type Route =
  | { name: 'home' }
  | { name: 'auth'; mode: 'signin' | 'signup'; role?: 'patient' | 'facility_manager' }
  | { name: 'facilities' }
  | { name: 'facility'; id: string }
  | { name: 'compare'; ids: string[] }
  | { name: 'book'; doctorId: string; facilityId: string }
  | { name: 'ticket'; bookingId: string }
  | { name: 'my-bookings' }
  | { name: 'register-facility' }
  | { name: 'facility-dashboard' };

export function parseHash(): Route {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const parts = hash.split('/').filter(Boolean);

  if (parts.length === 0) return { name: 'home' };

  switch (parts[0]) {
    case 'auth':
      if (parts[1] === 'signin') return { name: 'auth', mode: 'signin' };
      if (parts[1] === 'signup') return { name: 'auth', mode: 'signup', role: (parts[2] as 'patient' | 'facility_manager') || 'patient' };
      return { name: 'home' };
    case 'facilities':
      return { name: 'facilities' };
    case 'facility':
      if (parts[1]) return { name: 'facility', id: parts[1] };
      return { name: 'facilities' };
    case 'compare':
      if (parts[1]) return { name: 'compare', ids: parts.slice(1) };
      return { name: 'facilities' };
    case 'book':
      if (parts[1] && parts[2]) return { name: 'book', doctorId: parts[1], facilityId: parts[2] };
      return { name: 'facilities' };
    case 'ticket':
      if (parts[1]) return { name: 'ticket', bookingId: parts[1] };
      return { name: 'home' };
    case 'my-bookings':
      return { name: 'my-bookings' };
    case 'register-facility':
      return { name: 'register-facility' };
    case 'facility-dashboard':
      return { name: 'facility-dashboard' };
    default:
      return { name: 'home' };
  }
}

export function navigate(route: Route) {
  switch (route.name) {
    case 'home':
      window.location.hash = '/';
      break;
    case 'auth':
      window.location.hash = `/auth/${route.mode}${route.role ? '/' + route.role : ''}`;
      break;
    case 'facilities':
      window.location.hash = '/facilities';
      break;
    case 'facility':
      window.location.hash = `/facility/${route.id}`;
      break;
    case 'compare':
      window.location.hash = `/compare/${route.ids.join('/')}`;
      break;
    case 'book':
      window.location.hash = `/book/${route.doctorId}/${route.facilityId}`;
      break;
    case 'ticket':
      window.location.hash = `/ticket/${route.bookingId}`;
      break;
    case 'my-bookings':
      window.location.hash = '/my-bookings';
      break;
    case 'register-facility':
      window.location.hash = '/register-facility';
      break;
    case 'facility-dashboard':
      window.location.hash = '/facility-dashboard';
      break;
  }
}
