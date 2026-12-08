import { useEffect, useState } from 'react';
import { Power, Trash2, UserCog } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import adminApi from '../../services/adminApi';
import { apiError } from '../../services/api';
import { formatDate } from '../../utils/formatters';

export default function AdminUsers() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.users({ role: role || undefined, search: search || undefined });
      setUsers(res.data.users || []);
    } catch (error) {
      toast.error(apiError(error, 'Could not load users'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [role, search]);

  const toggleActive = async (user) => {
    try {
      await adminApi.updateUser(user.id, { is_active: !user.is_active });
      setUsers((list) => list.map((item) => (item.id === user.id ? { ...item, is_active: !item.is_active } : item)));
      toast.success(user.is_active ? 'Account deactivated' : 'Account reactivated');
    } catch (error) {
      toast.error(apiError(error, 'Could not update the account'));
    }
  };

  const remove = async (user) => {
    if (!window.confirm(`Delete ${user.name}? Their team memberships and submissions will be removed too.`)) return;
    try {
      await adminApi.removeUser(user.id);
      setUsers((list) => list.filter((item) => item.id !== user.id));
      toast.success('Account deleted');
    } catch (error) {
      toast.error(apiError(error, 'Could not delete the account'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name or email…"
            className="h-10 w-56 rounded-xl border border-white/10 bg-ink-900/80 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-400 focus:outline-none"
          />
          <select
            value={role}
            onChange={(event) => setRole(event.target.value)}
            className="h-10 rounded-xl border border-white/10 bg-ink-900/80 px-3 text-sm text-slate-200 focus:border-brand-400 focus:outline-none"
          >
            <option value="">All roles</option>
            <option value="participant">Participants</option>
            <option value="judge">Judges</option>
            <option value="admin">Admins</option>
          </select>
        </div>
        <p className="text-[12px] text-slate-500">{users.length} accounts</p>
      </div>

      {loading ? (
        <PageLoader label="Loading accounts…" />
      ) : users.length === 0 ? (
        <EmptyState icon={UserCog} title="No accounts found" message="Try clearing the filters." />
      ) : (
        <div className="panel overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th className="hidden sm:table-cell">Joined</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="font-medium text-slate-200">{user.name}</td>
                    <td className="text-slate-400">{user.email}</td>
                    <td>
                      <Badge tone={user.role === 'admin' ? 'brand' : user.role === 'judge' ? 'cyan' : 'slate'}>{user.role}</Badge>
                    </td>
                    <td className="hidden text-[12px] text-slate-500 sm:table-cell">{formatDate(user.created_at)}</td>
                    <td>
                      <Badge tone={user.is_active ? 'lime' : 'red'}>{user.is_active ? 'active' : 'disabled'}</Badge>
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => toggleActive(user)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-white/[0.06] hover:text-amber-300"
                          aria-label="Toggle account"
                        >
                          <Power size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(user)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-red-500/10 hover:text-red-300"
                          aria-label="Delete account"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
