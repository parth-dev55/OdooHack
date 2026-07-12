import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Camera, User as UserIcon, Mail, Phone, Calendar, Clock, Shield, Key, AlertTriangle, CheckCircle2, Briefcase, Hash } from 'lucide-react';

const profileSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  phone: z.string().min(10, "Phone number must be at least 10 characters"),
  email: z.string().email("Invalid email address"),
  passwordConfirm: z.string().optional(),
  avatar: z.string().optional(),
}).refine(data => {
  if (data.email) {
    // We expect a passwordConfirm if email is changed, but we handle the check when comparing with original email.
    return true; 
  }
  return true;
}, { message: "Password is required to change email", path: ["passwordConfirm"] });

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[a-z]/, "Must contain at least one lowercase letter")
    .regex(/[0-9]/, "Must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Must contain at least one special character"),
  confirmPassword: z.string().min(1, "Confirm password is required"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function ProfileView() {
  const queryClient = useQueryClient();
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Fetch Profile Data
  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const res = await axios.get('/api/profile');
      return res.data;
    }
  });

  const { register, handleSubmit, formState: { errors }, reset, watch, setError } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      email: '',
      passwordConfirm: '',
      avatar: '',
    }
  });

  useEffect(() => {
    if (profile) {
      reset({
        fullName: profile.fullName || '',
        phone: profile.phone || '',
        email: profile.email || '',
        passwordConfirm: '',
        avatar: profile.avatar || '',
      });
    }
  }, [profile, reset]);

  const watchedEmail = watch('email');
  const isEmailChanged = watchedEmail !== profile?.email;

  // Profile Update Mutation
  const updateProfile = useMutation({
    mutationFn: async (data: ProfileFormValues) => {
      const res = await axios.put('/api/profile', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setIsEditing(false);
      showToast('success', 'Profile updated successfully');
    },
    onError: (err: any) => {
      const errMsg = err.response?.data?.error || 'Failed to update profile';
      showToast('error', errMsg);
      if (errMsg.toLowerCase().includes('password')) {
        setError('passwordConfirm', { type: 'manual', message: errMsg });
      }
    }
  });

  // Password Change Mutation
  const changePassword = useMutation({
    mutationFn: async (data: PasswordFormValues) => {
      const res = await axios.post('/api/change-password', data);
      return res.data;
    },
    onSuccess: () => {
      setIsChangingPassword(false);
      showToast('success', 'Password changed successfully');
    },
    onError: () => {
      showToast('error', 'Failed to change password');
    }
  });

  const { register: registerPwd, handleSubmit: handlePwdSubmit, formState: { errors: pwdErrors }, reset: resetPwd } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema)
  });

  const showToast = (type: 'success' | 'error', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const onSubmitProfile = (data: ProfileFormValues) => {
    if (isEmailChanged && !data.passwordConfirm) {
      setError('passwordConfirm', { type: 'manual', message: "Password required to change email." });
      return;
    }
    updateProfile.mutate(data);
  };

  const onSubmitPassword = (data: PasswordFormValues) => {
    changePassword.mutate(data);
    resetPwd();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-xl border ${
          toastMessage.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
        }`}>
          {toastMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
          <span className="font-semibold text-sm">{toastMessage.text}</span>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-900)] font-display">User Profile</h1>
        <p className="text-[var(--text-500)] text-sm mt-1">Manage your personal information and account security.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Avatar & Quick Info */}
        <div className="space-y-6">
          <div className="bg-[var(--card-bg)] rounded-xl border border-[var(--border-color)] p-6 shadow-xl flex flex-col items-center text-center transition-colors">
            <div className="relative mb-4 group cursor-pointer">
              <div className="w-24 h-24 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-cyan-500/50 flex items-center justify-center overflow-hidden">
                {profile?.avatar ? (
                  <img src={profile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="w-10 h-10 text-cyan-500 dark:text-cyan-400" />
                )}
              </div>
              <button className="absolute bottom-0 right-0 p-2 bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 rounded-full text-white dark:text-black transition-colors shadow-lg shadow-cyan-500/20">
                <Camera className="w-4 h-4" />
              </button>
            </div>
            
            <h2 className="text-lg font-bold text-[var(--text-900)]">{profile?.fullName}</h2>
            <div className="mt-1 flex flex-wrap justify-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 text-xs font-bold uppercase tracking-wider">
                <Shield className="w-3.5 h-3.5" />
                {profile?.role}
              </div>
            </div>
            
            <div className="mt-6 w-full space-y-4 text-sm text-left border-t border-slate-200 dark:border-white/10 pt-6">
              <div className="flex items-center gap-3 text-[var(--text-700)]">
                <Mail className="w-4 h-4 text-[var(--text-400)] shrink-0" />
                <span className="truncate">{profile?.email || 'No email provided'}</span>
              </div>
              <div className="flex items-center gap-3 text-[var(--text-700)]">
                <Phone className="w-4 h-4 text-[var(--text-400)] shrink-0" />
                <span>{profile?.phone}</span>
              </div>
              {profile?.employeeId && (
                <div className="flex items-center gap-3 text-[var(--text-700)]">
                  <Hash className="w-4 h-4 text-[var(--text-400)] shrink-0" />
                  <span>ID: {profile.employeeId}</span>
                </div>
              )}
              {profile?.department && (
                <div className="flex items-center gap-3 text-[var(--text-700)]">
                  <Briefcase className="w-4 h-4 text-[var(--text-400)] shrink-0" />
                  <span>{profile.department}</span>
                </div>
              )}
              <div className="flex items-center gap-3 text-[var(--text-700)]">
                <Calendar className="w-4 h-4 text-[var(--text-400)] shrink-0" />
                <span>Joined {new Date(profile?.dateJoined).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-3 text-[var(--text-700)]">
                <Clock className="w-4 h-4 text-[var(--text-400)] shrink-0" />
                <span>Last login {new Date(profile?.lastLogin).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Edit Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Edit Profile Form */}
          <div className="bg-[var(--card-bg)] rounded-xl border border-[var(--border-color)] p-6 shadow-xl transition-colors">
            <div className="flex items-center justify-between mb-6 border-b border-slate-200 dark:border-white/5 pb-4">
              <div>
                <h3 className="text-lg font-bold text-[var(--text-900)]">Personal Information</h3>
                <p className="text-xs text-[var(--text-500)] mt-0.5">Update your contact details and identity.</p>
              </div>
              {!isEditing && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 rounded-lg text-sm font-bold transition-colors text-[var(--text-800)]"
                >
                  Edit Profile
                </button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={handleSubmit(onSubmitProfile)} className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[var(--text-600)]">Full Name</label>
                    <input 
                      {...register('fullName')} 
                      className="w-full rounded-xl px-4 py-2.5 text-sm transition-all focus:ring-2 focus:ring-cyan-500/50 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)]"
                    />
                    {errors.fullName && <span className="text-xs font-semibold text-red-500">{errors.fullName.message}</span>}
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[var(--text-600)]">Phone Number</label>
                    <input 
                      {...register('phone')} 
                      className="w-full rounded-xl px-4 py-2.5 text-sm transition-all focus:ring-2 focus:ring-cyan-500/50 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)]"
                    />
                    {errors.phone && <span className="text-xs font-semibold text-red-500">{errors.phone.message}</span>}
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-bold text-[var(--text-600)]">
                      {profile?.email ? "Email Address" : "Add Email Address"}
                    </label>
                    <input 
                      {...register('email')} 
                      type="email"
                      className="w-full rounded-xl px-4 py-2.5 text-sm transition-all focus:ring-2 focus:ring-cyan-500/50 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)]"
                    />
                    {errors.email && <span className="text-xs font-semibold text-red-500">{errors.email.message}</span>}
                  </div>

                  {isEmailChanged && (
                    <div className="space-y-1.5 md:col-span-2 bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-500/20 p-4 rounded-xl">
                      <label className="text-xs font-bold text-cyan-800 dark:text-cyan-400 flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5" />
                        Confirm Password to Change Email
                      </label>
                      <input 
                        {...register('passwordConfirm')} 
                        type="password"
                        placeholder="Enter your current password"
                        className="w-full rounded-lg px-4 py-2 mt-2 text-sm transition-all focus:ring-2 focus:ring-cyan-500/50 bg-white dark:bg-black/20"
                      />
                      {errors.passwordConfirm && <span className="text-xs font-semibold text-red-500 mt-1 block">{errors.passwordConfirm.message}</span>}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-3 mt-6 pt-4">
                  <button 
                    type="button" 
                    onClick={() => {
                      reset();
                      setIsEditing(false);
                    }}
                    className="px-4 py-2.5 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent rounded-xl text-sm font-bold text-[var(--text-600)] transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={updateProfile.isPending}
                    className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-black rounded-xl text-sm font-bold transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50"
                  >
                    {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-4">
                <div>
                  <div className="text-xs font-bold text-[var(--text-500)] uppercase tracking-wider">Full Name</div>
                  <div className="text-sm font-semibold text-[var(--text-800)] mt-1.5">{profile?.fullName}</div>
                </div>
                <div>
                  <div className="text-xs font-bold text-[var(--text-500)] uppercase tracking-wider">Email Address</div>
                  <div className="text-sm font-semibold text-[var(--text-800)] mt-1.5">{profile?.email || '—'}</div>
                </div>
                <div>
                  <div className="text-xs font-bold text-[var(--text-500)] uppercase tracking-wider">Phone Number</div>
                  <div className="text-sm font-semibold text-[var(--text-800)] mt-1.5">{profile?.phone || '—'}</div>
                </div>
                <div>
                  <div className="text-xs font-bold text-[var(--text-500)] uppercase tracking-wider">Account Status</div>
                  <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {profile?.status}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Change Password Card */}
          <div className="bg-[var(--card-bg)] rounded-xl border border-[var(--border-color)] p-6 shadow-xl transition-colors">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 rounded-lg">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--text-900)]">Security</h3>
                <p className="text-xs text-[var(--text-500)] mt-0.5">Update your password to keep your account secure.</p>
              </div>
            </div>

            {!isChangingPassword ? (
              <button 
                onClick={() => setIsChangingPassword(true)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 rounded-lg text-sm font-bold transition-colors text-[var(--text-800)]"
              >
                Change Password
              </button>
            ) : (
              <form onSubmit={handlePwdSubmit(onSubmitPassword)} className="space-y-4 max-w-md animate-in fade-in zoom-in-95 duration-200">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[var(--text-600)]">Current Password</label>
                  <input 
                    type="password"
                    {...registerPwd('currentPassword')} 
                    className="w-full rounded-xl px-4 py-2.5 text-sm transition-all focus:ring-2 focus:ring-cyan-500/50 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)]"
                  />
                  {pwdErrors.currentPassword && <span className="text-xs font-semibold text-red-500">{pwdErrors.currentPassword.message}</span>}
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[var(--text-600)]">New Password</label>
                  <input 
                    type="password"
                    {...registerPwd('newPassword')} 
                    className="w-full rounded-xl px-4 py-2.5 text-sm transition-all focus:ring-2 focus:ring-cyan-500/50 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)]"
                  />
                  {pwdErrors.newPassword && <span className="text-xs font-semibold text-red-500">{pwdErrors.newPassword.message}</span>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[var(--text-600)]">Confirm New Password</label>
                  <input 
                    type="password"
                    {...registerPwd('confirmPassword')} 
                    className="w-full rounded-xl px-4 py-2.5 text-sm transition-all focus:ring-2 focus:ring-cyan-500/50 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)]"
                  />
                  {pwdErrors.confirmPassword && <span className="text-xs font-semibold text-red-500">{pwdErrors.confirmPassword.message}</span>}
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="submit" 
                    disabled={changePassword.isPending}
                    className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-black rounded-xl text-sm font-bold transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50"
                  >
                    {changePassword.isPending ? 'Updating...' : 'Update Password'}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => {
                      resetPwd();
                      setIsChangingPassword(false);
                    }}
                    className="px-4 py-2.5 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent rounded-xl text-sm font-bold text-[var(--text-600)] transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Danger Zone */}
          <div className="bg-red-50 dark:bg-red-500/5 rounded-xl border border-red-200 dark:border-red-500/20 p-6 transition-colors">
            <h3 className="text-lg font-bold text-red-600 dark:text-red-400 mb-2">Danger Zone</h3>
            <p className="text-sm text-red-500/80 dark:text-red-400/80 mb-5">Once you deactivate your account, there is no going back. Please be certain.</p>
            <button className="px-5 py-2.5 bg-red-100 hover:bg-red-200 dark:bg-red-500/10 dark:hover:bg-red-500/20 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 rounded-xl text-sm font-bold transition-colors">
              Deactivate Account
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
