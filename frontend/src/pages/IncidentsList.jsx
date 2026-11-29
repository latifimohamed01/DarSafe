import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { AlertCircle, Clock, CheckCircle2, MoreVertical, Loader2, Plus } from 'lucide-react';

const IncidentsList = () => {
  const [incidents, setIncidents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const userData = localStorage.getItem('user');
  const user = userData ? JSON.parse(userData) : null;
  const isStaff = ['admin', 'security', 'maintenance'].includes(user?.role);

  const fetchIncidents = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/incidents');
      setIncidents(response.data.incidents || []);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Failed to load incidents. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/incidents/${id}/status`, { status: newStatus });
      fetchIncidents(); // Refresh the list
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-2xl text-[10px] tracking-widest uppercase font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30"><Clock className="w-3 h-3 mr-1" /> Pending</span>;
      case 'In Progress':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-2xl text-[10px] tracking-widest uppercase font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30"><Loader2 className="w-3 h-3 mr-1 animate-spin" /> In Progress</span>;
      case 'Resolved':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-2xl text-[10px] tracking-widest uppercase font-bold bg-light-blue/10 text-light-blue border border-light-blue/30"><CheckCircle2 className="w-3 h-3 mr-1" /> Resolved</span>;
      case 'Closed':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-2xl text-[10px] tracking-widest uppercase font-bold bg-white/10 text-slate-300 border border-white/20">Closed</span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-2xl text-[10px] tracking-widest uppercase font-bold bg-white/10 text-slate-300 border border-white/20">{status}</span>;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical': return 'text-rose-400 bg-rose-500/10 border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.3)]';
      case 'High': return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
      case 'Medium': return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
      case 'Low': return 'text-slate-300 bg-white/5 border-white/10';
      default: return 'text-slate-300 bg-white/5 border-white/10';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[500px] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-soft-purple animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-in fade-in zoom-in-95 duration-500 space-y-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black text-white uppercase tracking-widest text-shadow-[0_0_10px_#958CE8]">Network <span className="text-soft-purple">Anomalies</span></h1>
            <p className="text-soft-purple mt-1 text-sm">Manage and track reported infrastructural issues.</p>
          </div>
          <Link
            to="/report-incident"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-2xl bg-soft-purple/10 hover:bg-soft-purple/20 border border-soft-purple/30 text-soft-purple font-bold uppercase tracking-widest text-sm shadow-[0_4px_15px_rgba(149,140,232,0.1)] transition-colors"
          >
            <Plus className="w-5 h-5 mr-1" />
            Report Issue
          </Link>
        </div>

        {error && (
          <div className="mb-6 bg-rose-500/10 p-4 rounded-2xl border border-rose-500/30 flex items-start text-rose-400">
            <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
            <p className="font-bold tracking-wide uppercase text-[10px]">{error}</p>
          </div>
        )}

        <div className="bg-neo-panel backdrop-blur-md rounded-3xl shadow-sm border border-white/5 overflow-hidden">
          {incidents.length === 0 ? (
            <div className="p-12 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-soft-purple/5 border border-soft-purple/20 text-soft-purple mb-4 shadow-[0_4px_15px_rgba(149,140,232,0.1)]">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-black text-white mb-1 uppercase tracking-widest">No Active Anomalies</h3>
              <p className="text-slate-400 text-sm">The grid is functioning perfectly. No issues detected.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/5">
                <thead className="bg-black/20">
                  <tr>
                    <th className="px-6 py-4 text-left text-[10px] font-black text-soft-purple uppercase tracking-[0.2em]">Issue</th>
                    {isStaff && <th className="px-6 py-4 text-left text-[10px] font-black text-soft-purple uppercase tracking-[0.2em]">Originator</th>}
                    <th className="px-6 py-4 text-left text-[10px] font-black text-soft-purple uppercase tracking-[0.2em]">Status</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black text-soft-purple uppercase tracking-[0.2em]">Log Date</th>
                    {isStaff && <th className="px-6 py-4 text-left text-[10px] font-black text-soft-purple uppercase tracking-[0.2em]">Actions</th>}
                  </tr>
                </thead>
                <tbody className="bg-transparent divide-y divide-white/5">
                  {incidents.map((incident) => (
                    <tr key={incident.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-white tracking-wide">{incident.title}</span>
                          <span className="text-xs text-slate-400 mt-0.5 truncate max-w-xs">{incident.description}</span>
                          <div className="flex items-center mt-2 space-x-2">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-widest bg-white/10 text-slate-300 border border-white/20">
                              {incident.category}
                            </span>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-widest border ${getPriorityColor(incident.priority)}`}>
                              {incident.priority}
                            </span>
                          </div>
                        </div>
                      </td>
                      {isStaff && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-white tracking-wide">
                            {incident.first_name || incident.last_name ? `${incident.first_name || ''} ${incident.last_name || ''}`.trim() : incident.username}
                          </div>
                          <div className="text-[10px] tracking-widest uppercase font-bold text-slate-500 mt-1">ID: {incident.user_id}</div>
                        </td>
                      )}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(incident.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-400">
                        {new Date(incident.created_at).toLocaleDateString()}
                      </td>
                      {isStaff && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <select
                            value={incident.status}
                            onChange={(e) => handleStatusChange(incident.id, e.target.value)}
                            className="block w-full pl-3 pr-8 py-1.5 text-xs font-bold uppercase tracking-widest border-soft-purple/30 focus:outline-none focus:ring-1 focus:ring-soft-purple sm:text-sm rounded-2xl bg-black/50 text-white border"
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IncidentsList;
