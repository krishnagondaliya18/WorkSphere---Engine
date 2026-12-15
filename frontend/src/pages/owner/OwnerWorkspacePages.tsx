import React, { useState } from 'react';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import type { UserRole } from '@/shared/api/types';
import type { ProjectStatus } from '@/shared/types/workspace';
import {
  Building,
  Users,
  UserPlus,
  Trash2,
  FolderGit2,
  Plus,
  BarChart3,
  ShieldAlert,
  Settings,
  CheckCircle2,
  GitBranch,
  KeyRound,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/* 1. COMPANY PROFILE PAGE                                                    */
/* -------------------------------------------------------------------------- */
export const OwnerOrganizationPage: React.FC = () => {
  const { activeOrganization } = useAuth();
  const { state, updateOrganization } = useWorkspace();

  const org = state.organizations.find(
    (o) => o.id === activeOrganization?.organizationId
  );

  const [name, setName] = useState(org?.name || activeOrganization?.organizationName || '');
  const [industry, setIndustry] = useState(org?.industry || '');
  const [website, setWebsite] = useState(org?.website || '');
  const [location, setLocation] = useState(org?.location || '');
  const [size, setSize] = useState(org?.size || '1-50 Employees');
  const [description, setDescription] = useState(org?.description || '');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!org) return;
    updateOrganization(org.id, { name, industry, website, location, size, description });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Company Profile</h1>
        <p className="text-sm text-slate-500">
          Manage your organization details shown across employee portals and public job listings.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
          <Building className="w-5 h-5 text-teal-600" />
          <h2 className="text-base font-bold text-slate-800">Organization Details</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Company Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Industry</label>
            <input
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g. Enterprise Software"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Surat, Gujarat"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Company Size
            </label>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option>1-50 Employees</option>
              <option>50-200 Employees</option>
              <option>200-1,000 Employees</option>
              <option>1,000+ Employees</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Website</label>
          <input
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://yourcompany.com"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            About Company
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          {saved ? (
            <span className="text-xs font-semibold text-emerald-600 inline-flex items-center space-x-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Company profile saved!</span>
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-lg shadow-sm"
          >
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. DEPARTMENTS & TEAMS PAGE                                                */
/* -------------------------------------------------------------------------- */
export const OwnerDepartmentsPage: React.FC = () => {
  const { activeOrganization } = useAuth();
  const { state, addDepartment, deleteDepartment } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const depts = state.departments.filter((d) => d.organizationId === orgId);
  const members = state.members.filter((m) => m.organizationId === orgId);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [headMemberId, setHeadMemberId] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addDepartment({
      organizationId: orgId,
      name: name.trim(),
      description: description.trim(),
      headMemberId: headMemberId || undefined,
    });
    setName('');
    setDescription('');
    setHeadMemberId('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Departments &amp; Teams</h1>
        <p className="text-sm text-slate-500">
          Organize your company into departments and assign department heads.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3.5 h-fit"
        >
          <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <Plus className="w-4 h-4 text-teal-600" />
            <span>Create Department</span>
          </h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Department Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Engineering, Marketing"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Department Head
            </label>
            <select
              value={headMemberId}
              onChange={(e) => setHeadMemberId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="">Select Lead / Manager (Optional)</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.firstName} {m.lastName} ({m.designation})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Team focus and responsibilities..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-lg"
          >
            Add Department
          </button>
        </form>

        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {depts.map((dept) => {
            const head = members.find((m) => m.id === dept.headMemberId);
            const deptMembers = members.filter((m) => m.departmentId === dept.id);
            return (
              <div
                key={dept.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900">{dept.name}</h3>
                    <button
                      type="button"
                      onClick={() => deleteDepartment(dept.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded"
                      title="Delete department"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{dept.description || 'No description'}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 text-xs space-y-1">
                  <div className="text-slate-600">
                    Head:{' '}
                    <span className="font-semibold text-slate-900">
                      {head ? `${head.firstName} ${head.lastName}` : 'Unassigned'}
                    </span>
                  </div>
                  <div className="text-teal-700 font-semibold">
                    {deptMembers.length} team member{deptMembers.length !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. WORKFORCE MEMBERS, ACCESS CREDENTIALS & SENIOR-JUNIOR HIERARCHY         */
/* -------------------------------------------------------------------------- */
export const OwnerMembersPage: React.FC = () => {
  const { activeOrganization } = useAuth();
  const { state, addWorkforceMember, updateWorkforceMember, removeWorkforceMember } =
    useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const members = state.members.filter((m) => m.organizationId === orgId);
  const depts = state.departments.filter((d) => d.organizationId === orgId);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('Password@123');
  const [role, setRole] = useState<UserRole>('ROLE_EMPLOYEE');
  const [departmentId, setDepartmentId] = useState(depts[0]?.id || '');
  const [designation, setDesignation] = useState('');
  const [reportsToId, setReportsToId] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addWorkforceMember({
      organizationId: orgId,
      firstName,
      lastName,
      email,
      password,
      role,
      departmentId: departmentId || depts[0]?.id,
      designation: designation || role.replace('ROLE_', '').replace(/_/g, ' '),
      reportsToId: reportsToId || undefined,
    });
    setNotice(
      `Provisioned ${created.firstName} ${created.lastName}! They can now sign in at /login with email "${created.email}" and password "${password}".`
    );
    setFirstName('');
    setLastName('');
    setEmail('');
    setDesignation('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Workforce Members &amp; Access Hierarchy
        </h1>
        <p className="text-sm text-slate-500">
          Provision Company HR, Senior Managers, and Employees with login access and connect Junior &rarr; Senior reporting lines.
        </p>
      </div>

      {notice && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start space-x-2.5">
          <KeyRound className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add Member Form */}
        <form
          onSubmit={handleAddMember}
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3.5 h-fit"
        >
          <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <UserPlus className="w-4 h-4 text-teal-600" />
            <span>Add Employee / Manager / HR</span>
          </h2>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                First Name *
              </label>
              <input
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Amit"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Last Name *
              </label>
              <input
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Patel"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Login Email *
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="amit@company.com"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Login Password *
            </label>
            <input
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Portal Role *
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="ROLE_EMPLOYEE">Employee (Junior)</option>
                <option value="ROLE_PROJECT_MANAGER">Project Manager (Senior)</option>
                <option value="ROLE_HR_MANAGER">HR Manager</option>
                <option value="ROLE_COMPANY_OWNER">Company Owner</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Department
              </label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                {depts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Job Title / Designation *
            </label>
            <input
              required
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="e.g. Junior Java Developer"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Reports To (Senior / Manager)
            </label>
            <select
              value={reportsToId}
              onChange={(e) => setReportsToId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="">None (Top-Level Leadership)</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.firstName} {m.lastName} — {m.role.replace('ROLE_', '')}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1">
              Daily work reports &amp; extension requests from this member will automatically route to their selected Senior.
            </p>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-lg shadow-sm"
          >
            Create Member &amp; Grant Access
          </button>
        </form>

        {/* Member Table + Reporting Tree */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Users className="w-4 h-4 text-teal-600" />
                <span>Directory &amp; Reporting Controls ({members.length})</span>
              </h2>
            </div>

            <div className="divide-y divide-slate-100">
              {members.map((m) => {
                const dept = depts.find((d) => d.id === m.departmentId);
                return (
                  <div
                    key={m.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-sm text-slate-900">
                        {m.firstName} {m.lastName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {m.designation} &bull; {dept?.name || 'General'} &bull;{' '}
                        <span className="font-mono text-slate-600">{m.email}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={m.role}
                        onChange={(e) =>
                          updateWorkforceMember(m.id, { role: e.target.value as UserRole })
                        }
                        className="px-2 py-1 text-xs border border-slate-200 rounded-lg bg-slate-50"
                      >
                        <option value="ROLE_COMPANY_OWNER">Company Owner</option>
                        <option value="ROLE_HR_MANAGER">HR Manager</option>
                        <option value="ROLE_PROJECT_MANAGER">Project Manager</option>
                        <option value="ROLE_EMPLOYEE">Employee</option>
                      </select>

                      <select
                        value={m.reportsToId || ''}
                        onChange={(e) =>
                          updateWorkforceMember(m.id, {
                            reportsToId: e.target.value || undefined,
                          })
                        }
                        className="px-2 py-1 text-xs border border-slate-200 rounded-lg bg-slate-50"
                      >
                        <option value="">Reports to: None</option>
                        {members
                          .filter((other) => other.id !== m.id)
                          .map((other) => (
                            <option key={other.id} value={other.id}>
                              Senior: {other.firstName} {other.lastName}
                            </option>
                          ))}
                      </select>

                      {m.role !== 'ROLE_COMPANY_OWNER' && (
                        <button
                          type="button"
                          onClick={() => removeWorkforceMember(m.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                          title="Remove member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Visual Senior -> Junior Tree */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2 mb-3">
              <GitBranch className="w-4 h-4 text-teal-600" />
              <span>Connected Reporting Chain</span>
            </h3>
            <div className="space-y-3">
              {members
                .filter((m) => !m.reportsToId)
                .map((top) => {
                  const directJuniors = members.filter((j) => j.reportsToId === top.id);
                  return (
                    <div key={top.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-xs font-bold text-slate-900">
                        {top.firstName} {top.lastName}{' '}
                        <span className="text-teal-700 font-semibold">
                          ({top.role.replace('ROLE_', '')})
                        </span>
                      </div>
                      {directJuniors.length > 0 && (
                        <div className="mt-2 pl-4 border-l-2 border-teal-300 space-y-2">
                          {directJuniors.map((mid) => {
                            const subJuniors = members.filter((s) => s.reportsToId === mid.id);
                            return (
                              <div key={mid.id} className="text-xs">
                                <span className="font-semibold text-slate-800">
                                  &rarr; {mid.firstName} {mid.lastName}
                                </span>{' '}
                                <span className="text-slate-500">({mid.designation})</span>
                                {subJuniors.length > 0 && (
                                  <div className="mt-1 pl-4 border-l-2 border-slate-300 space-y-1">
                                    {subJuniors.map((jr) => (
                                      <div key={jr.id} className="text-[11px] text-slate-600">
                                        &rarr; <strong>{jr.firstName} {jr.lastName}</strong> ({jr.designation})
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. COMPANY PROJECTS PAGE                                                   */
/* -------------------------------------------------------------------------- */
export const OwnerProjectsPage: React.FC = () => {
  const { activeOrganization } = useAuth();
  const { state, addProject, updateProjectStatus } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const projects = state.projects.filter((p) => p.organizationId === orgId);
  const members = state.members.filter((m) => m.organizationId === orgId);
  const depts = state.departments.filter((d) => d.organizationId === orgId);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [managerId, setManagerId] = useState('');
  const [departmentId, setDepartmentId] = useState(depts[0]?.id || '');
  const [deadline, setDeadline] = useState('2026-12-31');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addProject({
      organizationId: orgId,
      name: name.trim(),
      code: code.trim().toUpperCase() || 'PRJ-01',
      description: description.trim(),
      departmentId: departmentId || undefined,
      managerId: managerId || undefined,
      deadline,
    });
    setName('');
    setCode('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Company Projects</h1>
        <p className="text-sm text-slate-500">
          Launch projects and assign Project Managers to oversee execution and team reporting.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3.5 h-fit"
        >
          <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <Plus className="w-4 h-4 text-teal-600" />
            <span>New Company Project</span>
          </h2>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Project Name *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Customer Portal"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Code</label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="CP-01"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Project Manager (Senior)
            </label>
            <select
              value={managerId}
              onChange={(e) => setManagerId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="">Select Manager</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.firstName} {m.lastName} ({m.role.replace('ROLE_', '')})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {depts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Deadline</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Project scope & goals..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-lg"
          >
            Launch Project
          </button>
        </form>

        <div className="lg:col-span-2 space-y-4">
          {projects.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              No projects created yet. Add your first project on the left.
            </div>
          ) : (
            projects.map((p) => {
              const mgr = members.find((m) => m.id === p.managerId);
              const projTasks = state.tasks.filter((t) => t.projectId === p.id);
              const done = projTasks.filter((t) => t.status === 'DONE').length;
              const pct = projTasks.length ? Math.round((done / projTasks.length) * 100) : 0;

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                        {p.code}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-1 flex items-center space-x-2">
                        <FolderGit2 className="w-4 h-4 text-teal-600" />
                        <span>{p.name}</span>
                      </h3>
                    </div>

                    <select
                      value={p.status}
                      onChange={(e) =>
                        updateProjectStatus(p.id, e.target.value as ProjectStatus)
                      }
                      className="px-2.5 py-1 text-xs font-semibold border border-slate-200 rounded-lg bg-slate-50 self-start"
                    >
                      <option value="PLANNING">Planning</option>
                      <option value="ACTIVE">Active</option>
                      <option value="ON_HOLD">On Hold</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  </div>

                  <p className="text-xs text-slate-600">{p.description}</p>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>
                        Manager:{' '}
                        <strong>{mgr ? `${mgr.firstName} ${mgr.lastName}` : 'Unassigned'}</strong>
                      </span>
                      <span>
                        {done}/{projTasks.length} tasks ({pct}%) &bull; Due {p.deadline}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-600 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. ANALYTICS & KPIs PAGE                                                   */
/* -------------------------------------------------------------------------- */
export const OwnerAnalyticsPage: React.FC = () => {
  const { activeOrganization } = useAuth();
  const { state } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const tasks = state.tasks.filter((t) => t.organizationId === orgId);
  const reports = state.workReports.filter((r) => r.organizationId === orgId);
  const apps = state.applications.filter((a) => a.organizationId === orgId);
  const depts = state.departments.filter((d) => d.organizationId === orgId);
  const members = state.members.filter((m) => m.organizationId === orgId);

  const totalHours = reports.reduce((sum, r) => sum + (Number(r.hoursWorked) || 0), 0);
  const approvedReports = reports.filter((r) => r.status === 'APPROVED').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics &amp; KPIs</h1>
        <p className="text-sm text-slate-500">
          Real-time operational metrics computed from your workspace tasks, reports, and hiring pipeline.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <BarChart3 className="w-4 h-4 text-teal-600" />
            <span>Task Execution Breakdown ({tasks.length})</span>
          </h2>
          {(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'] as const).map((status) => {
            const count = tasks.filter((t) => t.status === status).length;
            const pct = tasks.length ? Math.round((count / tasks.length) * 100) : 0;
            return (
              <div key={status} className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>{status.replace('_', ' ')}</span>
                  <span>
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-600 rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900">
            Work Reporting &amp; Hiring Summary
          </h2>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-slate-500">Logged Work Hours</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{totalHours}h</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-slate-500">Approved Reports</div>
              <div className="text-2xl font-bold text-emerald-700 mt-1">
                {approvedReports} / {reports.length}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-slate-500">Active Candidates</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{apps.length}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-slate-500">Departments</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{depts.length}</div>
            </div>
          </div>

          <div className="pt-2">
            <h3 className="text-xs font-semibold text-slate-700 mb-2">Headcount by Department</h3>
            <div className="space-y-1.5 text-xs">
              {depts.map((d) => (
                <div key={d.id} className="flex justify-between text-slate-600">
                  <span>{d.name}</span>
                  <span className="font-bold text-slate-900">
                    {members.filter((m) => m.departmentId === d.id).length} members
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. AUDIT TRAIL PAGE                                                        */
/* -------------------------------------------------------------------------- */
export const OwnerAuditLogsPage: React.FC = () => {
  const { activeOrganization } = useAuth();
  const { state } = useWorkspace();
  const [filter, setFilter] = useState('');

  const orgId = activeOrganization?.organizationId || '';
  const logs = state.auditLogs
    .filter((l) => l.organizationId === orgId)
    .filter(
      (l) =>
        !filter.trim() ||
        l.action.toLowerCase().includes(filter.toLowerCase()) ||
        l.actorName.toLowerCase().includes(filter.toLowerCase()) ||
        l.target.toLowerCase().includes(filter.toLowerCase())
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Audit Trail</h1>
          <p className="text-sm text-slate-500">
            Immutable operational history of member provisioning, tasks, reports, and hiring actions.
          </p>
        </div>
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Search actor, action, or target..."
          className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white w-full sm:w-64"
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        {logs.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">No audit events match.</div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start space-x-3">
                <ShieldAlert className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    {log.action.replace(/_/g, ' ')}{' '}
                    <span className="font-normal text-slate-500">&bull; {log.target}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{log.details}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    By {log.actorName} ({log.actorRole})
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono text-slate-400 shrink-0">
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. WORKSPACE SETTINGS PAGE                                                 */
/* -------------------------------------------------------------------------- */
export const OwnerSettingsPage: React.FC = () => {
  const { activeOrganization } = useAuth();
  const { state, updateOrganization } = useWorkspace();
  const org = state.organizations.find(
    (o) => o.id === activeOrganization?.organizationId
  );
  const [saved, setSaved] = useState(false);

  if (!org) return null;

  const toggleSetting = (
    key: 'allowPublicCareers' | 'requireDailyReports' | 'autoApproveExtensions'
  ) => {
    updateOrganization(org.id, { [key]: !org[key] });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Workspace Settings</h1>
        <p className="text-sm text-slate-500">
          Configure public careers visibility, reporting policies, and workspace governance.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <Settings className="w-5 h-5 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">Governance &amp; Policies</h2>
          </div>
          {saved && <span className="text-xs font-semibold text-emerald-600">Saved!</span>}
        </div>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <div className="text-sm font-semibold text-slate-900">
              Publish Jobs on Public Careers Portal
            </div>
            <div className="text-xs text-slate-500">
              Allow students &amp; candidates on /careers to discover and apply to open roles.
            </div>
          </div>
          <input
            type="checkbox"
            checked={org.allowPublicCareers}
            onChange={() => toggleSetting('allowPublicCareers')}
            className="w-5 h-5 accent-teal-600"
          />
        </label>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <div className="text-sm font-semibold text-slate-900">
              Require Daily Work Reports
            </div>
            <div className="text-xs text-slate-500">
              Prompt employees to submit daily progress reports to their assigned Senior Manager.
            </div>
          </div>
          <input
            type="checkbox"
            checked={org.requireDailyReports}
            onChange={() => toggleSetting('requireDailyReports')}
            className="w-5 h-5 accent-teal-600"
          />
        </label>

        <div className="pt-4 border-t border-slate-100 text-xs text-slate-500">
          Workspace Slug: <span className="font-mono font-semibold text-slate-800">{org.slug}</span>
        </div>
      </div>
    </div>
  );
};
