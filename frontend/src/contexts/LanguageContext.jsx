import React, { createContext, useState, useContext, useEffect } from 'react';
import { translations } from '../utils/translations';

const LanguageContext = createContext();

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(() => {
        const savedLang = localStorage.getItem('app_language');
        return savedLang || 'fr';
    });

    useEffect(() => {
        localStorage.setItem('app_language', language);
        // Toggle RTL for Arabic
        if (language === 'ar') {
            document.documentElement.dir = 'rtl';
            document.documentElement.lang = 'ar';
        } else {
            document.documentElement.dir = 'ltr';
            document.documentElement.lang = language;
        }
    }, [language]);

    const changeLanguage = (lang) => {
        setLanguage(lang);
    };

    const t = (keyStr) => {
        const keys = keyStr.split('.');
        let current = translations[language];
        for (const key of keys) {
            if (current[key] === undefined) {
                // fallback to fr
                let fallback = translations['fr'];
                for (const k of keys) {
                    if (fallback[k] === undefined) return keyStr;
                    fallback = fallback[k];
                }
                return fallback;
            }
            current = current[key];
        }
        return current;
    };

    return (
        <LanguageContext.Provider value={{ language, changeLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};
