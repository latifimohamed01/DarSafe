import React, { useState, useEffect } from 'react';
import { Plus, X, Upload, Map, Clock, Image as ImageIcon, CheckCircle, Info, ChevronRight } from 'lucide-react';
import api from '../utils/api';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';

const SharedAreas = () => {
    const { theme } = useTheme();
    const { t } = useLanguage();
    
    // User Context
    let user = { role: 'user' };
    try {
        const storedUser = localStorage.getItem('user');
        if (storedUser) user = JSON.parse(storedUser);
    } catch (e) {}

    const isAdmin = user.role === 'admin';

    const [areas, setAreas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isBookModalOpen, setIsBookModalOpen] = useState(false);
    const [selectedArea, setSelectedArea] = useState(null);

    // Form states
    const [formData, setFormData] = useState({
        name: '', description: '', opening_time: '08:00', closing_time: '20:00', images: []
    });
    const [bookingData, setBookingData] = useState({
        date: '', start_time: '', end_time: ''
    });

    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const fetchAreas = async () => {
        try {
            const res = await api.get('/shared-areas');
            setAreas(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAreas();
    }, []);

    const resetMessages = () => { setError(null); setSuccess(null); };

    // --- Admin Add Area Functionality ---
    const handleAddArea = async (e) => {
        e.preventDefault();
        resetMessages();
        const data = new FormData();
        data.append('name', formData.name);
        data.append('description', formData.description);
        data.append('opening_time', formData.opening_time);
        data.append('closing_time', formData.closing_time);
        
        Array.from(formData.images).forEach(file => {
            data.append('images', file);
        });

        try {
            await api.post('/shared-areas', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setSuccess('Shared area created successfully!');
            setIsAddModalOpen(false);
            fetchAreas();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create area');
        }
    };

    const handleFileChange = (e) => {
        setFormData({ ...formData, images: e.target.files });
    };

    // --- User Booking Functionality ---
    const openBookModal = (area) => {
        resetMessages();
        setSelectedArea(area);
        setIsBookModalOpen(true);
    };

    const handleBookArea = async (e) => {
        e.preventDefault();
        resetMessages();

        // Construct complete datetime strings
        const startDateTime = `${bookingData.date}T${bookingData.start_time}`;
        const endDateTime = `${bookingData.date}T${bookingData.end_time}`;

        try {
            await api.post('/bookings', {
                shared_area_id: selectedArea.id,
                start_time: startDateTime,
                end_time: endDateTime
            });
            setSuccess('Booking successful!');
            setIsBookModalOpen(false);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to book area');
        }
    };

    const resolveImageUrl = (url) => {
        return url.startsWith('http') ? url : `http://localhost:5000${url}`;
    };

    return (
        <div className="min-h-screen px-4 py-8 lg:px-8 bg-transparent">
            {/* Header Section */}
            <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl lg:text-4xl font-black text-white tracking-widest drop-shadow-[0_4px_15px_rgba(149,140,232,0.3)]">
                        SHARED <span className="text-soft-purple">AREAS</span>
                    </h1>
                    <p className="text-slate-400 mt-2 tracking-wide text-sm flex items-center gap-2">
                        <Info size={16} className="text-soft-purple"/>
                        Discover and reserve premium facilities.
                    </p>
                </div>

                {isAdmin && (
                    <button 
                        onClick={() => setIsAddModalOpen(true)}
                        className="group relative inline-flex items-center gap-2 overflow-hidden rounded-3xl bg-soft-purple px-6 py-3 font-bold text-black transition-all hover:scale-105 hover:shadow-[0_0_30px_#958CE8]"
                    >
                        <Plus size={20} />
                        Add New Area
                        <div className="absolute inset-0 z-10 w-0 bg-white/20 transition-all duration-300 ease-out group-hover:w-full"></div>
                    </button>
                )}
            </div>

            {/* Notifications */}
            {success && (
                <div className="mb-6 rounded-3xl bg-green-500/10 border border-green-500/30 p-4 text-green-400 flex items-center gap-3 backdrop-blur-md">
                    <CheckCircle size={20} />
                    {success}
                </div>
            )}
            {error && (
                <div className="mb-6 rounded-3xl bg-rose-500/10 border border-rose-500/30 p-4 text-rose-400 flex items-center gap-3 backdrop-blur-md">
                    <X size={20} />
                    {error}
                </div>
            )}

            {/* Content Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {loading ? (
                    <div className="col-span-full h-64 flex items-center justify-center">
                        <div className="h-10 w-10 animate-spin rounded-2xl border-4 border-soft-purple/20 border-t-soft-purple"></div>
                    </div>
                ) : areas.length === 0 ? (
                    <div className="col-span-full rounded-3xl border border-white/5 bg-neo-panel p-12 text-center backdrop-blur-md">
                        <Map className="mx-auto h-16 w-16 text-slate-500 mb-4 opacity-50" />
                        <h3 className="text-xl font-bold text-white mb-2">No facilities available</h3>
                        <p className="text-slate-400">Check back later or contact administration.</p>
                    </div>
                ) : (
                    areas.map(area => (
                        <div key={area.id} className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-neo-panel backdrop-blur-md transition-all hover:-translate-y-2 hover:shadow-[0_10px_40px_rgba(149,140,232,0.15)] hover:border-soft-purple/50">
                            {/* Image Section */}
                            <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                                {area.images && area.images.length > 0 ? (
                                    <img 
                                        src={resolveImageUrl(area.images[0])} 
                                        alt={area.name} 
                                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    />
                                ) : (
                                    <div className="h-full w-full flex items-center justify-center bg-white/5 text-slate-500">
                                        <ImageIcon size={40} />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-soft-purple bg-soft-purple/10 border border-soft-purple/20 px-3 py-1 rounded-2xl backdrop-blur-md">
                                        <Clock size={12} />
                                        {area.opening_time} - {area.closing_time}
                                    </div>
                                </div>
                            </div>

                            {/* Info Section */}
                            <div className="flex flex-1 flex-col p-6">
                                <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">{area.name}</h3>
                                <p className="text-sm text-slate-400 mb-6 flex-1 line-clamp-3">
                                    {area.description || 'No description provided.'}
                                </p>

                                <button 
                                    onClick={() => openBookModal(area)}
                                    className="w-full flex items-center justify-center gap-2 rounded-2xl bg-white/5 border border-white/10 p-3 font-bold text-soft-purple transition hover:bg-soft-purple/10 hover:border-soft-purple/30"
                                >
                                    Book This Area <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Admin Add Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-md">
                    <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-neo-panel shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="absolute inset-0 bg-gradient-to-br from-soft-purple/5 to-transparent pointer-events-none"></div>
                        <div className="p-6 border-b border-white/5 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-white">Create Shared Area</h2>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white transition">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleAddArea} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-1">Area Name</label>
                                <input 
                                    type="text" required
                                    className="w-full rounded-2xl bg-black/50 border border-white/10 p-3 text-white focus:border-soft-purple focus:ring-1 focus:ring-soft-purple outline-none transition"
                                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-1">Description</label>
                                <textarea 
                                    className="w-full rounded-2xl bg-black/50 border border-white/10 p-3 text-white focus:border-soft-purple focus:ring-1 focus:ring-soft-purple outline-none transition min-h-24"
                                    value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                                ></textarea>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-300 mb-1">Opening Time</label>
                                    <input 
                                        type="time" required
                                        className="w-full rounded-2xl bg-black/50 border border-white/10 p-3 text-white focus:border-soft-purple focus:ring-1 focus:ring-soft-purple outline-none transition"
                                        value={formData.opening_time} onChange={e => setFormData({...formData, opening_time: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-300 mb-1">Closing Time</label>
                                    <input 
                                        type="time" required
                                        className="w-full rounded-2xl bg-black/50 border border-white/10 p-3 text-white focus:border-soft-purple focus:ring-1 focus:ring-soft-purple outline-none transition"
                                        value={formData.closing_time} onChange={e => setFormData({...formData, closing_time: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-1">Images</label>
                                <div className="border-2 border-dashed border-white/20 rounded-2xl p-4 text-center hover:border-soft-purple/50 transition bg-black/30">
                                    <input 
                                        type="file" multiple accept="image/*"
                                        onChange={handleFileChange}
                                        className="hidden" id="file-upload"
                                    />
                                    <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2 text-slate-400">
                                        <Upload size={24} className="text-soft-purple" />
                                        <span>Click to browse images</span>
                                        {formData.images.length > 0 && <span className="text-white text-xs">{formData.images.length} files selected</span>}
                                    </label>
                                </div>
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-5 py-2.5 rounded-2xl font-bold text-slate-400 hover:bg-white/5 transition">
                                    Cancel
                                </button>
                                <button type="submit" className="px-5 py-2.5 rounded-2xl font-bold bg-soft-purple text-black hover:shadow-[0_4px_20px_#958CE8] transition">
                                    Create Area
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Resident Booking Modal */}
            {isBookModalOpen && selectedArea && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-md">
                    <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-neo-panel shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-transparent pointer-events-none"></div>
                        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/20">
                            <h2 className="text-xl font-bold text-white tracking-widest uppercase">Reserve Area</h2>
                            <button onClick={() => setIsBookModalOpen(false)} className="text-slate-400 hover:text-white transition">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-6">
                            <div className="mb-6 flex items-center gap-4 border-b border-white/5 pb-4">
                                <div className="h-16 w-16 overflow-hidden rounded-3xl bg-black/50">
                                    {selectedArea.images && selectedArea.images.length > 0 ? (
                                        <img src={resolveImageUrl(selectedArea.images[0])} alt="Area" className="h-full w-full object-cover"/>
                                    ) : <ImageIcon className="h-full w-full p-4 text-slate-500" />}
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-lg">{selectedArea.name}</h3>
                                    <p className="text-xs text-soft-purple uppercase font-bold tracking-widest">{selectedArea.opening_time} - {selectedArea.closing_time}</p>
                                </div>
                            </div>
                            
                            <form onSubmit={handleBookArea} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Booking Date</label>
                                    <input 
                                        type="date" required
                                        className="w-full rounded-2xl bg-black/50 border border-white/10 p-3 text-white focus:border-soft-purple focus:ring-1 focus:ring-soft-purple outline-none transition"
                                        value={bookingData.date} onChange={e => setBookingData({...bookingData, date: e.target.value})}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Start Time</label>
                                        <input 
                                            type="time" required
                                            className="w-full rounded-2xl bg-black/50 border border-white/10 p-3 text-white focus:border-soft-purple focus:ring-1 focus:ring-soft-purple outline-none transition"
                                            value={bookingData.start_time} onChange={e => setBookingData({...bookingData, start_time: e.target.value})}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">End Time</label>
                                        <input 
                                            type="time" required
                                            className="w-full rounded-2xl bg-black/50 border border-white/10 p-3 text-white focus:border-soft-purple focus:ring-1 focus:ring-soft-purple outline-none transition"
                                            value={bookingData.end_time} onChange={e => setBookingData({...bookingData, end_time: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <div className="text-xs text-slate-500 italic mt-2 text-center bg-white/5 p-2 rounded-2xl">
                                    Note: Maximum booking duration is 2 hours.
                                </div>
                                <div className="pt-4">
                                    <button type="submit" className="w-full py-3.5 rounded-2xl font-black uppercase tracking-widest bg-soft-purple text-black hover:shadow-[0_4px_20px_#958CE8] transition transform hover:-translate-y-0.5">
                                        Confirm Booking
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SharedAreas;
