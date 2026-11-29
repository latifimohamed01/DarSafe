import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { QrCode, Download } from 'lucide-react';

const MyQRCode = () => {
    const [qrCode, setQrCode] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchQrCode = async () => {
            try {
                const res = await api.get('/auth/my-qrcode');
                if (res.data.success) {
                    setQrCode(res.data.qrCode);
                }
            } catch (err) {
                console.error(err);
                setError('Failed to load QR code. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        fetchQrCode();
    }, []);

    const handleDownload = () => {
        if (!qrCode) return;
        const link = document.createElement('a');
        link.href = qrCode;
        link.download = 'MyQRCode.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) {
        return (
            <div className="flex h-full items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-soft-purple border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <header className="rounded-3xl border border-white/5 bg-neo-panel p-6 shadow-lg sm:p-8">
                <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-soft-purple/20 text-soft-purple shadow-inner">
                        <QrCode size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                            My QR Code
                        </h1>
                        <p className="mt-1 text-sm text-slate-400">
                            Present this QR Code to security to access the residence.
                        </p>
                    </div>
                </div>
            </header>

            <main className="rounded-3xl border border-white/5 bg-neo-panel p-6 shadow-lg sm:p-8">
                {error ? (
                    <div className="rounded-2xl bg-rose-500/10 p-4 text-center text-rose-400">
                        {error}
                    </div>
                ) : (
                    <div className="flex flex-col items-center space-y-6">
                        <div className="rounded-3xl bg-white p-4 shadow-xl">
                            {qrCode ? (
                                <img src={qrCode} alt="Personal QR Code" className="h-64 w-64 object-contain" />
                            ) : (
                                <div className="flex h-64 w-64 items-center justify-center text-slate-500">
                                    No QR Code Available
                                </div>
                            )}
                        </div>

                        <button
                            onClick={handleDownload}
                            className="flex items-center gap-2 rounded-2xl bg-soft-purple px-6 py-3 font-bold text-black transition-transform hover:scale-105 active:scale-95"
                        >
                            <Download size={20} />
                            Download QR Code
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
};

export default MyQRCode;
