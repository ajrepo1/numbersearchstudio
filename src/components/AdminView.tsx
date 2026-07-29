/**
 * Number Search Studio - Production Admin & WarriorPlus Webhook Console
 */

import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Users, 
  Search, 
  Plus, 
  RefreshCw, 
  Ban, 
  CheckCircle2, 
  History, 
  FlaskConical, 
  Send, 
  Loader2, 
  Key, 
  UserCheck, 
  AlertCircle,
  CreditCard,
  DollarSign
} from 'lucide-react';
import { UserProfile } from '../types';

interface AdminViewProps {
  user: UserProfile;
  onUpdateUser?: (updated: UserProfile) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({ user, onUpdateUser }) => {
  const [usersList, setUsersList] = useState<any[]>([]);
  const [transactionsList, setTransactionsList] = useState<any[]>([]);
  const [systemLogs, setSystemLogs] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loadingUsers, setLoadingUsers] = useState<boolean>(false);
  const [loadingTxns, setLoadingTxns] = useState<boolean>(false);
  const [loadingLogs, setLoadingLogs] = useState<boolean>(false);
  
  // Custom Credits Modal State
  const [selectedUserForCredits, setSelectedUserForCredits] = useState<any | null>(null);
  const [customCreditAmount, setCustomCreditAmount] = useState<number>(50);

  // Test Mode State
  const [testEmail, setTestEmail] = useState<string>('');
  const [testName, setTestName] = useState<string>('Test WarriorPlus Buyer');
  const [testTxnId, setTestTxnId] = useState<string>(`WP-TEST-${Math.floor(100000 + Math.random() * 900000)}`);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [message, setMessage] = useState<string>('');

  // Diagnostics & Sync State
  const [syncData, setSyncData] = useState<any | null>(null);
  const [loadingSync, setLoadingSync] = useState<boolean>(false);
  const [isRepairing, setIsRepairing] = useState<boolean>(false);

  // New User Creation Modal State
  const [showCreateUserModal, setShowCreateUserModal] = useState<boolean>(false);
  const [newUserEmail, setNewUserEmail] = useState<string>('');
  const [newUserPassword, setNewUserPassword] = useState<string>('User123!@#');
  const [newUserName, setNewUserName] = useState<string>('');
  const [newUserCredits, setNewUserCredits] = useState<number>(100);
  const [isCreatingUser, setIsCreatingUser] = useState<boolean>(false);

  const fetchSyncDiagnostics = async () => {
    setLoadingSync(true);
    try {
      const res = await fetch('/api/admin/sync-diagnostics');
      if (res.ok) {
        const data = await res.json();
        setSyncData(data);
      }
    } catch (e) {
      console.warn('Failed fetching sync diagnostics:', e);
    } finally {
      setLoadingSync(false);
    }
  };

  const handleRepairSync = async () => {
    setIsRepairing(true);
    setMessage('');
    try {
      const res = await fetch('/api/admin/repair-user-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage(data.message || 'User sync repair completed successfully!');
        setSyncData(data.diagnosticsResult);
        await fetchUsers();
        await fetchLogs();
      } else {
        setMessage(`Sync Repair Failed: ${data.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      setMessage(`Error repairing user sync: ${err.message}`);
    } finally {
      setIsRepairing(false);
    }
  };

  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserEmail) return;
    setIsCreatingUser(true);
    setMessage('');
    try {
      const res = await fetch('/api/admin/create-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: newUserEmail,
          password: newUserPassword,
          displayName: newUserName,
          credits: newUserCredits
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage(`User account created and synced! Email: ${data.user.email}, UID: ${data.user.uid}, Password: ${data.user.password}`);
        setShowCreateUserModal(false);
        setNewUserEmail('');
        setNewUserName('');
        await fetchUsers();
        await fetchSyncDiagnostics();
        await fetchLogs();
      } else {
        setMessage(`Failed to create user: ${data.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      setMessage(`Error creating user: ${err.message}`);
    } finally {
      setIsCreatingUser(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch(`/api/admin/users?q=${encodeURIComponent(searchQuery)}`);
      if (res.ok) {
        const data = await res.json();
        setUsersList(data.users || []);
      }
    } catch (e) {
      console.warn('Failed fetching users:', e);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchTransactions = async () => {
    setLoadingTxns(true);
    try {
      const res = await fetch('/api/admin/transactions');
      if (res.ok) {
        const data = await res.json();
        setTransactionsList(data.transactions || []);
      }
    } catch (e) {
      console.warn('Failed fetching transactions:', e);
    } finally {
      setLoadingTxns(false);
    }
  };

  const fetchLogs = async () => {
    setLoadingLogs(true);
    try {
      const res = await fetch('/api/admin/system-logs');
      if (res.ok) {
        const data = await res.json();
        setSystemLogs(data.logs || []);
      }
    } catch (e) {
      console.warn('Failed fetching system logs:', e);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchTransactions();
    fetchLogs();
    fetchSyncDiagnostics();
  }, []);

  // Handle Search submit
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchUsers();
  };

  // User Actions (Add Credits, Reset, Suspend, Reactivate)
  const handleUserAction = async (userId: string, action: 'ADD_CREDITS' | 'RESET_CREDITS' | 'SUSPEND' | 'REACTIVATE', amount?: number) => {
    setMessage('');
    try {
      const res = await fetch('/api/admin/user-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, action, amount })
      });

      if (res.ok) {
        const data = await res.json();
        setMessage(`Success: ${action} applied for ${data.email}. Remaining Credits: ${data.creditsRemaining}, Status: ${data.status}`);
        await fetchUsers();
        await fetchLogs();
        setSelectedUserForCredits(null);
      } else {
        setMessage('Failed executing admin action.');
      }
    } catch (e) {
      setMessage('Error connecting to server.');
    }
  };

  // Simulate WarriorPlus Webhook
  const handleSimulateWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSimulating(true);
    setTestResult(null);
    setMessage('');

    try {
      const res = await fetch('/api/admin/test-warriorplus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testEmail || `testbuyer_${Date.now()}@example.com`,
          name: testName,
          txnId: testTxnId
        })
      });

      const data = await res.json();
      setTestResult(data);
      if (data.success) {
        setMessage(`Test webhook processed! Account updated with 100 credits.`);
        await fetchUsers();
        await fetchTransactions();
        await fetchLogs();
      } else {
        setMessage(`Test webhook failed: ${data.error || data.message}`);
      }
    } catch (err: any) {
      setMessage(`Error running test webhook: ${err.message}`);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Page Header */}
      <div className="pb-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
            <ShieldAlert className="w-6 h-6 text-purple-600" />
            <span>Administrator Control Center</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Search customer accounts, add/reset credits, suspend users, view sales transactions, and inspect audit logs.
          </p>
        </div>

        {/* Primary Admin Badge */}
        <div className="bg-purple-900 text-white border border-purple-700 px-4 py-2.5 rounded-2xl flex items-center space-x-3 shadow-md">
          <div className="w-8 h-8 rounded-full bg-amber-400 text-purple-950 flex items-center justify-center font-black text-sm">
            👑
          </div>
          <div className="text-xs">
            <p className="font-extrabold text-amber-300">Admin Account Active</p>
            <p className="font-mono text-[11px] text-purple-200">md.fahim.sa6@gmail.com</p>
          </div>
        </div>
      </div>

      {message && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs font-bold text-emerald-900 flex items-center space-x-2 shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* 0. FIREBASE AUTH & FIRESTORE USER DIAGNOSTICS */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl border border-slate-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <UserCheck className="w-5 h-5 text-emerald-400" />
              <span>Firebase Auth & Firestore User Diagnostics</span>
              <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
                Single Source of Truth
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Real-time audit confirming parity between Firebase Authentication and Firestore profile documents.
            </p>
          </div>

          <div className="flex items-center space-x-2 flex-wrap gap-2">
            <button
              onClick={() => setShowCreateUserModal(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center space-x-1.5 cursor-pointer shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Create New User</span>
            </button>

            <button
              onClick={handleRepairSync}
              disabled={isRepairing}
              className="bg-purple-600 hover:bg-purple-500 disabled:bg-purple-900 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center space-x-1.5 cursor-pointer shadow-md"
            >
              {isRepairing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              <span>{isRepairing ? 'Repairing Sync...' : 'Admin: Repair User Sync'}</span>
            </button>

            <button
              onClick={fetchSyncDiagnostics}
              disabled={loadingSync}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs px-3 py-2 rounded-xl transition-all cursor-pointer"
              title="Refresh Diagnostics"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingSync ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Diagnostic Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Firebase Project ID</span>
            <span className="text-sm font-mono font-extrabold text-amber-400 block mt-1 truncate">
              {syncData?.projectId || 'number-search-studio'}
            </span>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Auth Users (SDK)</span>
            <span className="text-xl font-black text-white block mt-1">
              {loadingSync ? '...' : syncData?.totalAuthUsers ?? 0}
            </span>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Firestore Profiles</span>
            <span className="text-xl font-black text-white block mt-1">
              {loadingSync ? '...' : syncData?.totalFirestoreUsers ?? 0}
            </span>
          </div>

          <div className={`border rounded-2xl p-4 ${
            (syncData?.syncErrorsCount ?? 0) === 0 ? 'bg-emerald-950/40 border-emerald-500/30' : 'bg-rose-950/40 border-rose-500/30'
          }`}>
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block">Sync Status</span>
            <span className={`text-sm font-black block mt-1 ${
              (syncData?.syncErrorsCount ?? 0) === 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}>
              {(syncData?.syncErrorsCount ?? 0) === 0 ? '✓ 100% Synced' : `⚠ ${syncData?.syncErrorsCount} Sync Issue(s)`}
            </span>
          </div>
        </div>

        {/* Diagnostics Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-800/60 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3">User Email</th>
                <th className="py-2.5 px-3">Firebase UID</th>
                <th className="py-2.5 px-3 text-center">Auth User</th>
                <th className="py-2.5 px-3 text-center">Firestore Profile</th>
                <th className="py-2.5 px-3">Credits</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Sync Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-medium text-slate-300">
              {loadingSync ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-400">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-emerald-400 mb-1" />
                    <span>Auditing Firebase Authentication & Firestore...</span>
                  </td>
                </tr>
              ) : !syncData?.diagnostics || syncData.diagnostics.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500 italic">
                    No users found in Firebase. Click "Create New User" to initialize account.
                  </td>
                </tr>
              ) : (
                syncData.diagnostics.map((d: any) => (
                  <tr key={d.email} className="hover:bg-slate-800/40">
                    <td className="py-2.5 px-3 font-bold text-white font-sans">{d.email}</td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400">{d.uid}</td>
                    <td className="py-2.5 px-3 text-center">
                      {d.existsInAuth ? (
                        <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded font-extrabold border border-emerald-500/30">
                          ✓ Auth
                        </span>
                      ) : (
                        <span className="bg-rose-500/20 text-rose-300 text-[10px] px-2 py-0.5 rounded font-extrabold border border-rose-500/30">
                          ✗ Missing
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {d.existsInFirestore ? (
                        <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded font-extrabold border border-emerald-500/30">
                          ✓ Firestore
                        </span>
                      ) : (
                        <span className="bg-rose-500/20 text-rose-300 text-[10px] px-2 py-0.5 rounded font-extrabold border border-rose-500/30">
                          ✗ Missing
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-amber-300">{d.credits}</td>
                    <td className="py-2.5 px-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                        d.role === 'Admin' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-slate-700 text-slate-300'
                      }`}>
                        {d.role}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      {d.syncStatus === 'Synced' ? (
                        <span className="text-emerald-400 font-bold flex items-center space-x-1 text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Synced</span>
                        </span>
                      ) : (
                        <span className="text-amber-400 font-bold flex items-center space-x-1 text-[11px]">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>{d.syncStatus}</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE NEW USER MODAL */}
      {showCreateUserModal && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-xl font-extrabold text-slate-900 flex items-center space-x-2">
                <UserCheck className="w-6 h-6 text-emerald-600" />
                <span>Create New Synced User</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Creates account directly in Firebase Authentication and provisions Firestore profile at users/{"{uid}"}.
              </p>
            </div>

            <form onSubmit={handleCreateUserSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Customer Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. aj.fahim@yahoo.com"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Customer Name</label>
                <input
                  type="text"
                  placeholder="e.g. AJ Fahim"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Password</label>
                  <input
                    type="text"
                    required
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Initial Credits</label>
                  <input
                    type="number"
                    min="1"
                    max="10000"
                    value={newUserCredits}
                    onChange={(e) => setNewUserCredits(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-900 outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateUserModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingUser}
                  className="px-6 py-2.5 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition-all flex items-center space-x-2 cursor-pointer"
                >
                  {isCreatingUser ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserCheck className="w-4 h-4" />}
                  <span>{isCreatingUser ? 'Creating Account...' : 'Create & Sync User'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1. USER MANAGEMENT PANEL */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <Users className="w-5 h-5 text-blue-600" />
              <span>Customer Accounts Management</span>
            </h2>
            <p className="text-xs text-slate-500">Search users by Email or Transaction ID to grant credits, reset balances, or suspend access.</p>
          </div>

          <form onSubmit={handleSearch} className="flex items-center space-x-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search Email, Name, or Txn ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => { setSearchQuery(''); fetchUsers(); }}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-3 py-2.5 rounded-xl transition-all cursor-pointer"
              title="Reset Search"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3 px-3">Customer Email</th>
                <th className="py-3 px-3">Transaction ID</th>
                <th className="py-3 px-3">Role & Status</th>
                <th className="py-3 px-3">Credits Remaining</th>
                <th className="py-3 px-3">Credits Used</th>
                <th className="py-3 px-3">Purchase Date</th>
                <th className="py-3 px-3 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {loadingUsers ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" />
                    <span>Loading Firestore user collection...</span>
                  </td>
                </tr>
              ) : usersList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 italic">
                    No customer accounts found matching search criteria.
                  </td>
                </tr>
              ) : (
                usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-3 font-bold text-slate-900">
                      <div>{u.email}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{u.name || 'Publisher User'}</div>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs text-slate-600">
                      {u.transactionId || 'N/A'}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-col gap-1">
                        <span className={`w-fit px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          u.role === 'Admin' ? 'bg-purple-100 text-purple-900 border border-purple-200' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {u.role || 'User'}
                        </span>
                        <span className={`w-fit px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          u.status === 'suspended' ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}>
                          {u.status || 'active'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-black text-slate-900 text-sm">
                      {u.creditsRemaining ?? 100}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-slate-500">
                      {u.creditsUsed ?? 0}
                    </td>
                    <td className="py-3.5 px-3 text-slate-500 text-[11px]">
                      {u.purchaseDate ? new Date(u.purchaseDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="py-3.5 px-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => handleUserAction(u.id, 'ADD_CREDITS', 10)}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[11px] px-2 py-1 rounded-lg border border-emerald-200 transition-colors"
                        title="Add +10 Credits"
                      >
                        +10
                      </button>
                      <button
                        onClick={() => handleUserAction(u.id, 'ADD_CREDITS', 50)}
                        className="bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold text-[11px] px-2 py-1 rounded-lg border border-emerald-300 transition-colors"
                        title="Add +50 Credits"
                      >
                        +50
                      </button>
                      <button
                        onClick={() => setSelectedUserForCredits(u)}
                        className="bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-[11px] px-2 py-1 rounded-lg border border-purple-200 transition-colors"
                        title="Add Custom Credits"
                      >
                        Custom
                      </button>
                      <button
                        onClick={() => handleUserAction(u.id, 'RESET_CREDITS')}
                        className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] px-2 py-1 rounded-lg border border-blue-200 transition-colors"
                        title="Reset to 100 Credits"
                      >
                        Reset 100
                      </button>
                      {u.status === 'suspended' ? (
                        <button
                          onClick={() => handleUserAction(u.id, 'REACTIVATE')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] px-2.5 py-1 rounded-lg transition-colors"
                        >
                          Reactivate
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUserAction(u.id, 'SUSPEND')}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] px-2 py-1 rounded-lg border border-rose-200 transition-colors"
                          title="Suspend account (Refund / Chargeback)"
                        >
                          Suspend
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CUSTOM CREDITS MODAL */}
      {selectedUserForCredits && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Add Custom Credits</h3>
            <p className="text-xs text-slate-500">
              User: <span className="font-bold text-slate-800">{selectedUserForCredits.email}</span>
            </p>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Amount of Credits to Add</label>
              <input
                type="number"
                min="1"
                max="10000"
                value={customCreditAmount}
                onChange={(e) => setCustomCreditAmount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 outline-none focus:border-purple-500"
              />
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedUserForCredits(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleUserAction(selectedUserForCredits.id, 'ADD_CREDITS', customCreditAmount)}
                className="px-5 py-2 rounded-xl text-xs font-extrabold bg-purple-600 hover:bg-purple-700 text-white shadow-md"
              >
                Grant +{customCreditAmount} Credits
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. TRANSACTIONS VIEW PANEL */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <CreditCard className="w-5 h-5 text-emerald-600" />
              <span>Sales & IPN Transactions Log</span>
            </h2>
            <p className="text-xs text-slate-500">Real-time record of all incoming sales, test webhooks, refunds, and chargebacks.</p>
          </div>
          <button
            onClick={fetchTransactions}
            className="text-xs font-bold text-emerald-700 hover:underline flex items-center space-x-1 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingTxns ? 'animate-spin' : ''}`} />
            <span>Refresh Transactions</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Transaction ID</th>
                <th className="py-2.5 px-3">Buyer Email</th>
                <th className="py-2.5 px-3">Product Name</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {loadingTxns ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-emerald-600 mb-1" />
                    <span>Loading transaction record...</span>
                  </td>
                </tr>
              ) : transactionsList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400 italic">
                    No sales transactions logged yet. Run a webhook test above to simulate a purchase!
                  </td>
                </tr>
              ) : (
                transactionsList.map((tx) => (
                  <tr key={tx.id || tx.transactionId} className="hover:bg-slate-50 font-mono text-[11px]">
                    <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                      {tx.purchaseDate ? new Date(tx.purchaseDate).toLocaleString() : 'N/A'}
                    </td>
                    <td className="py-2.5 px-3 text-slate-900 font-bold">{tx.transactionId}</td>
                    <td className="py-2.5 px-3 text-slate-700 font-sans">{tx.buyerEmail}</td>
                    <td className="py-2.5 px-3 text-slate-600 font-sans">{tx.productId || 'Number Search Studio Pro'}</td>
                    <td className="py-2.5 px-3 text-slate-900 font-bold">${tx.price || '17.00'} {tx.currency || 'USD'}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        tx.status === 'refund' || tx.status === 'chargeback' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {tx.status || 'sale'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. SYSTEM AUDIT LOGS */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
            <History className="w-5 h-5 text-slate-600" />
            <span>System Audit & Execution Logs</span>
          </h2>
          <button
            onClick={fetchLogs}
            className="text-xs font-bold text-blue-600 hover:underline flex items-center space-x-1 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingLogs ? 'animate-spin' : ''}`} />
            <span>Refresh Logs</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Event Type</th>
                <th className="py-2.5 px-3">Email</th>
                <th className="py-2.5 px-3">Transaction ID</th>
                <th className="py-2.5 px-3">Details / Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {systemLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-400 italic">
                    No system audit logs recorded yet.
                  </td>
                </tr>
              ) : (
                systemLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 font-mono text-[11px]">
                    <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        log.event === 'WEBHOOK_RECEIVED' ? 'bg-purple-100 text-purple-800' :
                        log.event === 'ACCOUNT_CREATED' ? 'bg-emerald-100 text-emerald-800' :
                        log.event === 'REFUND' || log.event === 'CHARGEBACK' ? 'bg-rose-100 text-rose-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {log.event}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-900 font-bold font-sans">{log.email || 'N/A'}</td>
                    <td className="py-2.5 px-3 text-slate-600">{log.transactionId || 'N/A'}</td>
                    <td className="py-2.5 px-3 text-slate-600 font-sans">{log.message}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. WARRIORPLUS WEBHOOK SIMULATOR */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                <span>WarriorPlus Webhook Test Simulator</span>
                <span className="text-[10px] font-black uppercase tracking-wider bg-purple-500/20 text-purple-300 px-2.5 py-0.5 rounded-full border border-purple-500/30">
                  TEST CONSOLE
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Simulates an incoming WarriorPlus sale IPN, creates a customer account, provisions 100 book credits, logs the transaction, and sends a Welcome Email.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSimulateWebhook} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300">Buyer Email</label>
            <input
              type="email"
              placeholder="buyer@gmail.com"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-purple-400"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300">Buyer Name</label>
            <input
              type="text"
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-purple-400"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300">Transaction ID</label>
            <input
              type="text"
              value={testTxnId}
              onChange={(e) => setTestTxnId(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-purple-400 font-mono"
            />
          </div>

          <div className="sm:col-span-3 pt-2 flex items-center justify-end">
            <button
              type="submit"
              disabled={isSimulating}
              className="bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800 text-white font-black text-xs px-6 py-3 rounded-xl shadow-lg transition-all flex items-center space-x-2 cursor-pointer"
            >
              {isSimulating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{isSimulating ? 'Processing Webhook Flow...' : 'Send Simulated WarriorPlus Webhook'}</span>
            </button>
          </div>
        </form>

        {testResult && (
          <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-5 space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-700 pb-2">
              <span className="font-bold text-emerald-400 flex items-center space-x-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Simulation Result: {testResult.message}</span>
              </span>
              {testResult.duplicate && (
                <span className="bg-amber-500/20 text-amber-300 text-[10px] px-2 py-0.5 rounded border border-amber-500/30">
                  DUPLICATE TRANSACTION IGNORED
                </span>
              )}
            </div>

            {testResult.simulatedTransaction && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 text-[11px]">
                <p><strong>Email:</strong> {testResult.simulatedTransaction.email}</p>
                <p><strong>Txn ID:</strong> {testResult.simulatedTransaction.transactionId}</p>
                <p><strong>Credits Granted:</strong> {testResult.simulatedTransaction.creditsGranted}</p>
                <p><strong>Account Status:</strong> {testResult.simulatedTransaction.status}</p>
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
};
