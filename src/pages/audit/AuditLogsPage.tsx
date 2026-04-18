import React, { useEffect, useState } from 'react';
import { Shield, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { AuditLog } from '../../types';
import { formatDateTime } from '../../lib/utils';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(200)
      .then(({ data }) => { setLogs(data || []); setLoading(false); });
  }, []);

  const filtered = logs.filter(l => !search ||
    l.action.toLowerCase().includes(search.toLowerCase()) ||
    l.resource_type.toLowerCase().includes(search.toLowerCase()));

  const actionColors: Record<string, string> = {
    create: 'bg-emerald-100 text-emerald-700',
    update: 'bg-blue-100 text-blue-700',
    delete: 'bg-red-100 text-red-700',
    login: 'bg-amber-100 text-amber-700',
    logout: 'bg-slate-100 text-slate-600',
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-blue-500" />
            <div>
              <h3 className="font-semibold text-slate-900">Audit Logs</h3>
              <p className="text-sm text-slate-500">{filtered.length} system events</p>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search logs..." className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 w-60" />
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading audit logs...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Shield className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-400">No audit logs found</p>
            <p className="text-xs text-slate-300 mt-1">Activity will be recorded as you use the system</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  {['Timestamp', 'Action', 'Resource', 'Resource ID', 'Details'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">{formatDateTime(log.created_at)}</td>
                    <td className="py-3 px-4">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${actionColors[log.action.split(':')[0]] || 'bg-slate-100 text-slate-600'}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-700 capitalize">{log.resource_type.replace('_', ' ')}</td>
                    <td className="py-3 px-4 text-xs font-mono text-slate-400">{log.resource_id?.slice(0, 8) || '—'}...</td>
                    <td className="py-3 px-4 text-xs text-slate-500 max-w-xs truncate">
                      {log.new_data ? JSON.stringify(log.new_data).slice(0, 60) + '...' : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
