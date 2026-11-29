import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';

const ReportIncident = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    category: 'Maintenance',
    priority: 'Medium',
    description: ''
  });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: '', message: '' });

    try {
      await api.post('/incidents', formData);
      setStatus({ type: 'success', message: 'Incident reported successfully!' });
      setTimeout(() => {
        navigate('/incidents');
      }, 2000);
    } catch (err) {
      console.error(err);
      setStatus({ type: 'error', message: err.response?.data?.message || 'Failed to report incident. Please try again.' });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-500 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center text-sm text-soft-purple hover:text-white mb-6 transition-colors font-bold uppercase tracking-widest"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </button>

        <div className="bg-neo-panel backdrop-blur-md rounded-3xl shadow-2xl border border-white/5 overflow-hidden">
          <div className="p-8 border-b border-white/5 bg-gradient-to-r from-orange-500/10 to-transparent">
            <h1 className="text-2xl font-black text-white uppercase tracking-widest text-shadow-[0_0_10px_rgba(249,115,22,0.5)]">Report Anomaly</h1>
            <p className="text-slate-400 mt-2 text-sm font-bold tracking-wide">Log infrastructural or security anomalies to the central grid.</p>
          </div>

          <div className="p-8">
            {status.message && (
              <div className={`mb-6 p-4 rounded-2xl flex items-start ${
                status.type === 'success' ? 'bg-light-blue/10 text-light-blue border border-light-blue/30 shadow-[0_4px_15px_rgba(0,255,171,0.2)]' : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
              }`}>
                {status.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 mr-3 mt-0.5 text-light-blue flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 mr-3 mt-0.5 text-rose-400 flex-shrink-0" />
                )}
                <span className="text-[10px] uppercase font-bold tracking-widest mt-1">{status.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple mb-2">Anomaly Designation</label>
                <input
                  type="text"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-2xl border border-soft-purple/20 bg-black/50 text-white placeholder-slate-500 focus:ring-2 focus:ring-soft-purple focus:border-soft-purple transition-all text-sm shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                  placeholder="Classification protocol..."
                />
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple mb-2">Vector Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-2xl border border-soft-purple/20 bg-black/50 text-white focus:ring-2 focus:ring-soft-purple focus:border-soft-purple transition-all text-sm shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                  >
                    <option value="Maintenance">Infrastructure Maintenance</option>
                    <option value="Security">Grid Security</option>
                    <option value="Other">Unclassified</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple mb-2">Threat Priority</label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-2xl border border-soft-purple/20 bg-black/50 text-white focus:ring-2 focus:ring-soft-purple focus:border-soft-purple transition-all text-sm shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                  >
                    <option value="Low">Low Threat</option>
                    <option value="Medium">Medium Threat</option>
                    <option value="High">High Threat</option>
                    <option value="Critical">Critical Breach</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple mb-2">Detailed Report</label>
                <textarea
                  name="description"
                  required
                  rows="5"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-2xl border border-soft-purple/20 bg-black/50 text-white placeholder-slate-500 focus:ring-2 focus:ring-soft-purple focus:border-soft-purple transition-all text-sm resize-none shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                  placeholder="Transmit complete diagnostic logs..."
                ></textarea>
              </div>

              <div className="pt-4 border-t border-white/10 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-8 py-3.5 bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 border border-orange-500/50 font-black tracking-widest uppercase text-xs rounded-2xl shadow-[0_4px_15px_rgba(249,115,22,0.2)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-orange-400" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Transmitting...
                    </>
                  ) : (
                    'Transmit Report'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportIncident;
