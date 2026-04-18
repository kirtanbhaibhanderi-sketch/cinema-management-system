import React, { useState } from 'react';
import { User, Bell, Shield, Database, Globe, Palette } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../hooks/useAuth';

export const SettingsPage: React.FC = () => {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
    { id: 'security', label: 'Security', icon: <Shield className="w-4 h-4" /> },
    { id: 'system', label: 'System', icon: <Database className="w-4 h-4" /> },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div className="lg:col-span-1">
        <Card>
          <nav className="space-y-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </Card>
      </div>

      <div className="lg:col-span-3 space-y-6">
        {activeTab === 'profile' && (
          <Card>
            <h3 className="font-semibold text-slate-900 mb-6">Profile Settings</h3>
            <div className="flex items-center gap-6 mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center">
                <span className="text-white font-bold text-2xl">{profile?.full_name?.charAt(0) || 'A'}</span>
              </div>
              <div>
                <p className="font-semibold text-slate-900 text-lg">{profile?.full_name || 'Admin User'}</p>
                <p className="text-slate-500 capitalize">{profile?.role?.replace('_', ' ')}</p>
                <p className="text-slate-400 text-sm">{profile?.email}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input label="Full Name" defaultValue={profile?.full_name || ''} />
                <Input label="Email" defaultValue={profile?.email || ''} type="email" disabled />
              </div>
              <Input label="Phone" defaultValue={profile?.phone || ''} type="tel" />
              <div className="flex justify-end">
                <Button>Save Changes</Button>
              </div>
            </div>
          </Card>
        )}

        {activeTab === 'notifications' && (
          <Card>
            <h3 className="font-semibold text-slate-900 mb-6">Notification Preferences</h3>
            <div className="space-y-4">
              {[
                { label: 'New Bookings', desc: 'Get notified when new bookings are made', enabled: true },
                { label: 'Low Stock Alerts', desc: 'Alert when inventory falls below minimum', enabled: true },
                { label: 'Daily Revenue Report', desc: 'Daily summary of revenue across all cinemas', enabled: true },
                { label: 'Staff Attendance', desc: 'Attendance summary at end of day', enabled: false },
                { label: 'Show Cancellations', desc: 'When a show is cancelled', enabled: true },
                { label: 'Payroll Reminders', desc: 'Monthly payroll processing reminders', enabled: true },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between p-4 rounded-xl border border-slate-200">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{item.label}</p>
                    <p className="text-xs text-slate-500">{item.desc}</p>
                  </div>
                  <button className={`relative w-11 h-6 rounded-full transition-colors ${item.enabled ? 'bg-blue-600' : 'bg-slate-300'}`}>
                    <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${item.enabled ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              ))}
            </div>
          </Card>
        )}

        {activeTab === 'security' && (
          <Card>
            <h3 className="font-semibold text-slate-900 mb-6">Security Settings</h3>
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                <p className="text-sm font-medium text-emerald-800">Your account is secured</p>
                <p className="text-xs text-emerald-600 mt-1">Supabase authentication is active</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-3">Change Password</h4>
                <div className="space-y-3">
                  <Input label="Current Password" type="password" />
                  <Input label="New Password" type="password" />
                  <Input label="Confirm New Password" type="password" />
                  <Button>Update Password</Button>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-3">Active Sessions</h4>
                <div className="p-4 border border-slate-200 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-900">Current Session</p>
                      <p className="text-xs text-slate-400">Browser &bull; Active now</p>
                    </div>
                    <span className="text-xs text-emerald-600 font-medium">Current</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        )}

        {activeTab === 'system' && (
          <Card>
            <h3 className="font-semibold text-slate-900 mb-6">System Configuration</h3>
            <div className="space-y-4">
              {[
                { label: 'Currency', value: 'INR (Indian Rupee)', icon: <Globe className="w-4 h-4" /> },
                { label: 'Timezone', value: 'Asia/Kolkata (IST)', icon: <Globe className="w-4 h-4" /> },
                { label: 'GST Rate', value: '18%', icon: <Database className="w-4 h-4" /> },
                { label: 'Booking Expiry', value: '30 minutes', icon: <Database className="w-4 h-4" /> },
                { label: 'Theme', value: 'Light (Default)', icon: <Palette className="w-4 h-4" /> },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="text-slate-400">{item.icon}</div>
                    <div>
                      <p className="text-sm font-medium text-slate-700">{item.label}</p>
                      <p className="text-xs text-slate-500">{item.value}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">Change</Button>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
