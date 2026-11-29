import React, { useState, useEffect } from 'react';
import { 
  Users, Trash2, Calendar, Clock, 
  Search, Filter, ShieldCheck, Mail, ShieldAlert 
} from 'lucide-react';
import api from '../../utils/api';
import { useLanguage } from '../../contexts/LanguageContext';
import { message } from 'antd';

const AdminVisitorHistory = () => {
  const { t } = useLanguage();
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchVisitors();
  }, []);

  const fetchVisitors = async () => {
    try {
      setLoading(true);
      const res = await api.get('/visitors');
      if (res.data.success) {
        setVisitors(res.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch visitors:', error);
      message.error('Failed to load visitor history');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this visitor record?')) return;
    try {
      const res = await api.delete(`/visitors/${id}`);
      if (res.data.success) {
        message.success('Visitor deleted successfully');
        setVisitors(visitors.filter(v => v.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete visitor:', error);
      message.error('Error deleting visitor');
    }
  };

  const filteredVisitors = visitors.filter(v => {
    const matchesSearch = (v.name?.toLowerCase().includes(search.toLowerCase())) ||
                          (v.email?.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || v.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status, expectedDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expDate = new Date(expectedDate);
    expDate.setHours(0, 0, 0, 0);
    
    const isExpired = today > expDate && Math.ceil(Math.abs(today - expDate) / (1000 * 60 * 60 * 24)) > 1;

    if (status === 'completed') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400 border border-emerald-500/20">
          <ShieldCheck size={14} /> Completed
        </span>
      );
    }
    if (status === 'arrived') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-400 border border-blue-500/20">
          <Clock size={14} /> Arrived
        </span>
      );
    }
    if (isExpired) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-400 border border-red-500/20">
          <ShieldAlert size={14} /> Expired
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-500/10 px-2.5 py-1 text-xs font-medium text-yellow-400 border border-yellow-500/20">
        <Clock size={14} /> Pending
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-neo-bg text-white p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-3">
            <div className="rounded-2xl bg-soft-purple/10 p-2 border border-soft-purple/20">
              <Users className="text-soft-purple" size={28} />
            </div>
            Visitor History
          </h1>
          <p className="mt-2 text-slate-400">View and manage all visitor records across the residence.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search visitors by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-neo-panel py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 focus:border-soft-purple focus:outline-none focus:ring-1 focus:ring-soft-purple transition-all"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none rounded-2xl border border-white/10 bg-neo-panel py-2.5 pl-10 pr-10 text-sm text-white focus:border-soft-purple focus:outline-none focus:ring-1 focus:ring-soft-purple transition-all cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="arrived">Arrived</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="rounded-3xl border border-white/10 bg-neo-panel overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-black/20 text-slate-400">
              <tr>
                <th className="px-6 py-4 font-semibold">Visitor Details</th>
                <th className="px-6 py-4 font-semibold">Expected Date</th>
                <th className="px-6 py-4 font-semibold">Resident ID</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-400">
                    <div className="flex justify-center items-center gap-3">
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-soft-purple border-t-transparent"></div>
                      Loading history...
                    </div>
                  </td>
                </tr>
              ) : filteredVisitors.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3 text-slate-500">
                      <Users size={48} className="opacity-20" />
                      <p>No visitor records found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredVisitors.map((visitor) => (
                  <tr key={visitor.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-soft-purple/10 text-soft-purple font-bold">
                          {visitor.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-white">{visitor.name}</p>
                          {visitor.email && (
                            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                              <Mail size={12} /> {visitor.email}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-300">
                        <Calendar size={14} className="text-slate-500" />
                        {new Date(visitor.expected_date).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-400"># {visitor.resident_id}</span>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(visitor.status, visitor.expected_date)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(visitor.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
                        title="Delete record"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminVisitorHistory;
