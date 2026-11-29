import React from 'react';
import { Phone } from 'lucide-react';

const EmergencyButton = () => {
    return (
        <a
            href="tel:1548"
            className="fixed bottom-6 right-6 z-[9999] flex h-16 w-16 items-center justify-center rounded-2xl bg-red-600 text-white shadow-[0_4px_20px_rgba(220,38,38,0.8)] animate-pulse transition-transform hover:scale-110 active:scale-95"
            aria-label="Call Emergency 1548"
        >
            <Phone size={28} className="animate-bounce" />
        </a>
    );
};

export default EmergencyButton;
