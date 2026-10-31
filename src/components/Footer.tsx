import { HeartPulse } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 dark:bg-black dark:text-gray-500 py-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white">
                <HeartPulse size={22} />
              </div>
              <span className="text-xl font-bold text-white">ASPATAAL</span>
            </div>
            <p className="text-sm leading-relaxed">
              Real-time doctor availability and instant slot booking for patients across India. Compare facilities, check equipment quality, and book a 15-minute consultation in seconds.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">For Patients</h4>
            <ul className="space-y-2 text-sm">
              <li>Free to use, always</li>
              <li>Compare facilities side by side</li>
              <li>Real-time doctor schedules</li>
              <li>Instant slot tickets with countdown</li>
              <li>Rate and review facilities</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">For Healthcare Facilities</h4>
            <ul className="space-y-2 text-sm">
              <li>Monthly subscription plans</li>
              <li>Manage doctors and schedules</li>
              <li>Set your own slot pricing</li>
              <li>Upload campus & room photos</li>
              <li>Live booking management</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-gray-800 text-center text-sm">
          <p>&copy; 2026 ASPATAAL. Built for better healthcare access.</p>
        </div>
      </div>
    </footer>
  );
}
