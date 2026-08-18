import React, { useState } from 'react';
import {
  UserPlus,
  Key,
  Trash2,
  CheckCircle,
  XCircle,
  Search,
  UserCheck,
  UserX,
  X,
  Save,
} from 'lucide-react';
import { Student } from '../../types';

interface StudentManagerProps {
  students: Student[];
  onRefresh: () => void;
}

export const StudentManager: React.FC<StudentManagerProps> = ({ students, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [resetModalStudent, setResetModalStudent] = useState<Student | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [newStudent, setNewStudent] = useState({
    username: '',
    name: '',
    password: '123',
    targetScore: 1550,
  });

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStudent),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create student');
      }

      setShowAddModal(false);
      setNewStudent({ username: '', name: '', password: '123', targetScore: 1550 });
      onRefresh();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetModalStudent) return;
    try {
      const res = await fetch(`/api/students/${resetModalStudent.id}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword }),
      });

      if (!res.ok) throw new Error('Failed to update password');

      setResetModalStudent(null);
      setNewPassword('');
      alert('Password updated successfully.');
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this student account?')) return;
    try {
      const res = await fetch(`/api/students/${id}`, { method: 'DELETE' });
      if (res.ok) onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 text-slate-800">
      {/* Top action bar */}
      <div className="bg-white p-4 sm:p-5 rounded-xs border border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Student & Candidate Accounts</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Manage candidate logins, reset credentials, and view registration statuses.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* Search box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search candidate..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 border border-slate-300 rounded-xs text-xs w-48 sm:w-60 focus:outline-hidden"
            />
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-1.5 bg-[#0077c8] hover:bg-[#005fa3] text-white font-semibold text-xs rounded-xs flex items-center space-x-1.5 transition cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Candidate</span>
          </button>
        </div>
      </div>

      {/* Candidates Table */}
      <div className="bg-white rounded-xs border border-slate-300 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-300 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3">Candidate Name</th>
                <th className="px-5 py-3">Username / Login</th>
                <th className="px-5 py-3">Exams Taken</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-medium">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                    No matching candidates found.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 transition">
                    <td className="px-5 py-3.5 font-bold text-slate-900">{s.name}</td>
                    <td className="px-5 py-3.5 font-mono text-slate-600">{s.username}</td>
                    <td className="px-5 py-3.5 text-slate-600">{s.totalExamsTaken || 0}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-xs font-semibold ${
                          s.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {s.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        onClick={() => setResetModalStudent(s)}
                        className="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xs text-[11px] font-medium transition inline-flex items-center space-x-1 cursor-pointer"
                        title="Reset Password"
                      >
                        <Key className="w-3 h-3" />
                        <span>Reset PW</span>
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="p-1 text-slate-400 hover:text-red-600 rounded-xs transition inline-flex items-center cursor-pointer"
                        title="Delete Student"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white text-slate-900 border border-slate-300 rounded-xs max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in duration-150">
            <div className="flex items-center justify-between p-4 bg-[#1b2738] text-white">
              <h3 className="text-sm font-bold">Register New Candidate</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-xs cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddStudent} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Candidate Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jessica Taylor"
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                  className="w-full border border-slate-300 rounded-xs p-2 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Login Username (Candidate ID)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ptw_candidate_03"
                  value={newStudent.username}
                  onChange={(e) => setNewStudent({ ...newStudent, username: e.target.value })}
                  className="w-full border border-slate-300 rounded-xs p-2 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Initial Password
                </label>
                <input
                  type="password"
                  required
                  value={newStudent.password}
                  onChange={(e) => setNewStudent({ ...newStudent, password: e.target.value })}
                  className="w-full border border-slate-300 rounded-xs p-2 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0077c8] hover:bg-[#005fa3] text-white font-bold rounded-xs transition cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetModalStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white text-slate-900 border border-slate-300 rounded-xs max-w-sm w-full overflow-hidden shadow-2xl animate-in fade-in duration-150">
            <div className="flex items-center justify-between p-4 bg-[#1b2738] text-white">
              <h3 className="text-sm font-bold">
                Reset Password: {resetModalStudent.name}
              </h3>
              <button
                onClick={() => setResetModalStudent(null)}
                className="text-slate-400 hover:text-white p-1 rounded-xs cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleResetPassword} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-slate-300 rounded-xs p-2 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setResetModalStudent(null)}
                  className="px-4 py-2 border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0077c8] hover:bg-[#005fa3] text-white font-bold rounded-xs transition cursor-pointer"
                >
                  Save Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
