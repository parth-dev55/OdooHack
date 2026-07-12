import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Settings, Globe, Bell, Shield, Palette, HardDrive, Smartphone, CheckCircle2, AlertTriangle, Download, Trash2, PowerOff, Monitor, Sun, Moon } from 'lucide-react';
import { useTheme, Theme } from './ThemeProvider';

const settingsSchema = z.object({
  general: z.object({
    language: z.string(),
    timezone: z.string(),
    dateFormat: z.string(),
  }),
  appearance: z.object({
    theme: z.enum(['light', 'dark', 'system']),
    compactMode: z.boolean(),
    fontSize: z.enum(['small', 'medium', 'large']),
  }),
  notifications: z.object({
    email: z.boolean(),
    sms: z.boolean(),
    push: z.boolean(),
    maintenance: z.boolean(),
    trips: z.boolean(),
    expenses: z.boolean(),
  }),
  security: z.object({
    twoFactor: z.boolean(),
  })
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export default function SettingsView() {
  const queryClient = useQueryClient();
  const [activeSection, setActiveSection] = useState<'general' | 'appearance' | 'notifications' | 'security' | 'account'>('general');
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  
  const { theme: globalTheme, setTheme: setGlobalTheme } = useTheme();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const res = await axios.get('/api/settings');
      return res.data;
    }
  });

  const { register, handleSubmit, watch, setValue, formState: { isDirty }, reset } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: settings,
  });

  // If external theme changes (like via Navbar), update form state
  const formTheme = watch('appearance.theme');
  useEffect(() => {
    if (globalTheme && globalTheme !== formTheme) {
      setValue('appearance.theme', globalTheme, { shouldDirty: true });
    }
  }, [globalTheme, formTheme, setValue]);

  useEffect(() => {
    if (settings) {
      reset({
        ...settings,
        appearance: {
          ...settings.appearance,
          theme: globalTheme // prioritize local storage theme
        }
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings, reset]);

  const updateSettings = useMutation({
    mutationFn: async (data: SettingsFormValues) => {
      const res = await axios.put('/api/settings', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      showToast('success', 'Settings saved successfully');
    },
    onError: () => {
      showToast('error', 'Failed to save settings');
    }
  });

  const showToast = (type: 'success' | 'error', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const onSubmit = (data: SettingsFormValues) => {
    updateSettings.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const sections = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'account', label: 'Account Data', icon: HardDrive },
  ] as const;

  return (
    <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-8 text-[var(--text-color)]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-xl border ${
          toastMessage.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
        }`}>
          {toastMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
          <span className="font-semibold text-sm">{toastMessage.text}</span>
        </div>
      )}

      {/* Settings Navigation */}
      <aside className="w-full md:w-64 shrink-0 space-y-1">
        <div className="mb-6 px-3">
          <h1 className="text-2xl font-bold text-[var(--text-900)] font-display">Settings</h1>
          <p className="text-[var(--text-500)] text-xs mt-1">Manage app preferences.</p>
        </div>
        
        {sections.map((section) => {
          const Icon = section.icon;
          const isActive = activeSection === section.id;
          return (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                isActive 
                  ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 shadow-sm' 
                  : 'text-[var(--text-600)] hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{section.label}</span>
            </button>
          );
        })}
      </aside>

      {/* Settings Content */}
      <div className="flex-1">
        <div className="bg-[var(--card-bg)] rounded-xl border border-[var(--border-color)] p-6 sm:p-8 shadow-xl transition-colors">
          <form id="settings-form" onSubmit={handleSubmit(onSubmit)}>
            
            {/* GENERAL SETTINGS */}
            {activeSection === 'general' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-[var(--text-900)]">General Preferences</h3>
                  <p className="text-xs text-[var(--text-500)] mt-1">Localization and date formats.</p>
                </div>

                <div className="space-y-4 max-w-md">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[var(--text-600)]">Language</label>
                    <select {...register('general.language')} className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] rounded-xl px-4 py-2.5 focus:outline-none focus:border-cyan-500 transition-colors">
                      <option value="en">English (US)</option>
                      <option value="es">Spanish</option>
                      <option value="fr">French</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[var(--text-600)]">Timezone</label>
                    <select {...register('general.timezone')} className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] rounded-xl px-4 py-2.5 focus:outline-none focus:border-cyan-500 transition-colors">
                      <option value="UTC">UTC (Coordinated Universal Time)</option>
                      <option value="EST">EST (Eastern Standard Time)</option>
                      <option value="PST">PST (Pacific Standard Time)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[var(--text-600)]">Date Format</label>
                    <select {...register('general.dateFormat')} className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] rounded-xl px-4 py-2.5 focus:outline-none focus:border-cyan-500 transition-colors">
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* APPEARANCE SETTINGS */}
            {activeSection === 'appearance' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-[var(--text-900)]">Appearance</h3>
                  <p className="text-xs text-[var(--text-500)] mt-1">Customize how the application looks.</p>
                </div>

                <div className="space-y-6 max-w-md">
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-[var(--text-600)]">Theme Preference</label>
                    <div className="grid grid-cols-3 gap-3">
                      {['light', 'dark', 'system'].map((t) => {
                        const { onChange, ...rest } = register('appearance.theme');
                        return (
                          <label key={t} className={`flex items-center justify-center py-2 px-3 border rounded-xl cursor-pointer transition-colors ${watch('appearance.theme') === t ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400' : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-[var(--text-600)] hover:bg-slate-100 dark:hover:bg-white/10'}`}>
                            <input 
                              type="radio" 
                              value={t} 
                              {...rest}
                              onChange={(e) => {
                                onChange(e);
                                setGlobalTheme(e.target.value as Theme);
                              }}
                              className="hidden" 
                            />
                            <span className="text-sm font-bold capitalize">{t}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between py-3 border-b border-slate-200 dark:border-white/5">
                    <div>
                      <div className="text-sm font-bold text-[var(--text-800)]">Compact Mode</div>
                      <div className="text-xs text-[var(--text-500)] mt-0.5">Reduce padding and spacing to fit more data.</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" {...register('appearance.compactMode')} className="sr-only peer" />
                      <div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                    </label>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[var(--text-600)]">Font Size</label>
                    <select {...register('appearance.fontSize')} className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] rounded-xl px-4 py-2.5 focus:outline-none focus:border-cyan-500 transition-colors">
                      <option value="small">Small</option>
                      <option value="medium">Medium (Default)</option>
                      <option value="large">Large</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* NOTIFICATIONS SETTINGS */}
            {activeSection === 'notifications' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-[var(--text-900)]">Notifications</h3>
                  <p className="text-xs text-[var(--text-500)] mt-1">Manage when and how you receive alerts.</p>
                </div>

                <div className="space-y-6 max-w-lg">
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-[var(--text-500)] uppercase tracking-wider">Channels</h4>
                    
                    {[
                      { id: 'email', label: 'Email Notifications', desc: 'Receive alerts to your registered email address.' },
                      { id: 'sms', label: 'SMS Notifications', desc: 'Receive urgent alerts via text message.' },
                      { id: 'push', label: 'Push Notifications', desc: 'Receive in-app and browser notifications.' }
                    ].map((item) => (
                      <div key={item.id} className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-bold text-[var(--text-800)]">{item.label}</div>
                          <div className="text-xs text-[var(--text-500)] mt-0.5">{item.desc}</div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" {...register(`notifications.${item.id}` as any)} className="sr-only peer" />
                          <div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                        </label>
                      </div>
                    ))}
                  </div>

                  <div className="h-px bg-slate-200 dark:bg-white/5 my-4" />

                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-[var(--text-500)] uppercase tracking-wider">Event Alerts</h4>
                    
                    {[
                      { id: 'maintenance', label: 'Maintenance Alerts', desc: 'Notify when vehicles require service or inspection.' },
                      { id: 'trips', label: 'Trip Alerts', desc: 'Notify on trip delays, dispatch, or completion.' },
                      { id: 'expenses', label: 'Expense Alerts', desc: 'Notify when large expenses are recorded.' }
                    ].map((item) => (
                      <div key={item.id} className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-bold text-[var(--text-800)]">{item.label}</div>
                          <div className="text-xs text-[var(--text-500)] mt-0.5">{item.desc}</div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" {...register(`notifications.${item.id}` as any)} className="sr-only peer" />
                          <div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SECURITY SETTINGS */}
            {activeSection === 'security' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-[var(--text-900)]">Security</h3>
                  <p className="text-xs text-[var(--text-500)] mt-1">Manage 2FA and active sessions.</p>
                </div>

                <div className="space-y-6 max-w-lg">
                  <div className="flex items-center justify-between p-4 bg-cyan-50 dark:bg-cyan-500/5 border border-cyan-200 dark:border-cyan-500/20 rounded-xl">
                    <div>
                      <div className="text-sm font-bold text-cyan-800 dark:text-cyan-400 flex items-center gap-2">
                        Two-Factor Authentication (2FA)
                      </div>
                      <div className="text-xs text-[var(--text-600)] dark:text-cyan-400/70 mt-1">Add an extra layer of security to your account.</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" {...register('security.twoFactor')} className="sr-only peer" />
                      <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                    </label>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-[var(--text-800)]">Active Sessions</h4>
                    
                    <div className="space-y-3">
                      <div className="p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Smartphone className="w-5 h-5 text-[var(--text-400)]" />
                          <div>
                            <div className="text-sm font-bold text-[var(--text-900)]">Current Session</div>
                            <div className="text-xs text-[var(--text-500)] mt-0.5">Mac OS • Chrome • San Francisco, US</div>
                          </div>
                        </div>
                        <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 px-2 py-1 bg-emerald-50 dark:bg-emerald-500/10 rounded-md">Active</div>
                      </div>
                    </div>

                    <button type="button" className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 flex items-center gap-1.5 mt-2 transition-colors">
                      <PowerOff className="w-3.5 h-3.5" />
                      Logout from all other devices
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ACCOUNT SETTINGS (Danger Zone) */}
            {activeSection === 'account' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-[var(--text-900)]">Account Data</h3>
                  <p className="text-xs text-[var(--text-500)] mt-1">Manage your data and account deletion.</p>
                </div>

                <div className="space-y-4 max-w-lg">
                  <div className="p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-bold text-[var(--text-900)]">Download Personal Data</div>
                      <div className="text-xs text-[var(--text-500)] mt-1">Get a copy of all your data stored in TransitOps.</div>
                    </div>
                    <button type="button" className="shrink-0 p-2 bg-slate-200 dark:bg-white/5 hover:bg-slate-300 dark:hover:bg-white/10 border border-slate-300 dark:border-white/10 rounded-lg text-[var(--text-700)] transition-colors">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-4 bg-red-50 dark:bg-red-500/5 border border-red-200 dark:border-red-500/20 rounded-xl flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-bold text-red-600 dark:text-red-400">Delete Account</div>
                      <div className="text-xs text-red-500/80 mt-1">Permanently delete your account and all associated data. This action cannot be undone.</div>
                    </div>
                    <button type="button" className="shrink-0 px-4 py-2 bg-red-100 dark:bg-red-500/10 hover:bg-red-200 dark:hover:bg-red-500/20 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 rounded-lg text-xs font-bold transition-colors">
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Save Button (Sticky bottom or absolute depending on layout, here we just put it below) */}
            {activeSection !== 'account' && (
              <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/5 flex justify-end">
                <button 
                  type="submit"
                  disabled={!isDirty || updateSettings.isPending}
                  className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 disabled:opacity-50 text-white dark:text-black rounded-xl text-sm font-bold transition-all shadow-lg shadow-cyan-500/20"
                >
                  {updateSettings.isPending ? 'Saving...' : 'Save Settings'}
                </button>
              </div>
            )}

          </form>
        </div>
      </div>
    </div>
  );
}
