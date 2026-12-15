import React from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  ShieldCheck,
  Users,
  CheckCircle,
  ArrowRight,
  Briefcase,
  BellRing,
  BarChart3,
  ClipboardCheck,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-14 sm:py-20 lg:py-24 bg-gradient-to-b from-teal-50/60 via-white to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-teal-100/80 text-teal-800 text-xs font-semibold mb-5 sm:mb-6">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Unified Workforce, Project &amp; Hiring Platform</span>
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
            Run Your Entire Organization From One Unified Workspace
          </h1>
          <p className="mt-4 sm:mt-6 text-base sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            WorkSphere helps growing companies manage employees, coordinate projects, review daily work reports, and streamline hiring — giving every team clarity, accountability, and control.
          </p>
          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-6 sm:px-8 py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm sm:text-base shadow-lg shadow-teal-600/20 transition-all flex items-center justify-center space-x-2"
            >
              <span>Create Company Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-6 sm:px-8 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-sm sm:text-base transition-colors text-center"
            >
              Sign In to Organization
            </Link>
            <Link
              to="/careers"
              className="w-full sm:w-auto px-6 sm:px-8 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm sm:text-base transition-colors text-center"
            >
              Student Careers (130+ Jobs)
            </Link>
            <Link
              to="/profiles"
              className="w-full sm:w-auto px-6 sm:px-8 py-3.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 hover:bg-teal-100 font-semibold text-sm sm:text-base transition-colors text-center"
            >
              Talent Profiles
            </Link>
          </div>
        </div>
      </section>

      {/* Core Features & Business Solutions */}
      <section className="py-14 sm:py-20 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16">
            <h2 className="text-xs uppercase tracking-wider font-bold text-teal-600">
              Features &amp; Business Solutions
            </h2>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Built to Eliminate Operational Bottlenecks
            </p>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Replace scattered spreadsheets, disconnected chat threads, and manual status chasing with one cohesive platform designed for modern teams.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 mb-5">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Dedicated Company Workspaces
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every organization operates inside its own private workspace with role-based permissions, ensuring employee records, project plans, and business data stay completely confidential.
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 mb-5">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Workforce &amp; Department Hub
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Organize departments, onboard new employees smoothly, maintain an up-to-date staff directory, and track planned leaves without messy HR spreadsheets.
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 mb-5">
                <ClipboardCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Task Tracking &amp; Daily Work Reports
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Assign tasks with clear deadlines, collect structured end-of-day progress reports, approve submissions, and resolve blockers before they delay project delivery.
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 mb-5">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Integrated Hiring &amp; Careers Portal
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Publish open roles on your public careers page, review incoming applications, schedule interviews, and manage your recruitment pipeline end-to-end.
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 mb-5">
                <BellRing className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Automated Notifications &amp; Approvals
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Keep managers and employees aligned with real-time updates for task assignments, report reviews, deadline extension requests, and interview schedules.
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 mb-5">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Executive Visibility &amp; KPIs
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Track workforce capacity, active project milestones, task completion rates, and daily reporting compliance at a glance through role-focused dashboards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16">
            <h2 className="text-xs uppercase tracking-wider font-bold text-teal-600">How WorkSphere Works</h2>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
              From Setup to Daily Operations in Three Simple Steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="relative p-6 sm:p-8 rounded-2xl border border-slate-200 bg-slate-50/60">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-teal-600 text-white text-sm font-bold mb-4">
                1
              </span>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Launch Your Company Workspace</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Register your organization in seconds to create a private environment tailored to your company structure, teams, and subscription needs.
              </p>
            </div>

            <div className="relative p-6 sm:p-8 rounded-2xl border border-slate-200 bg-slate-50/60">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-teal-600 text-white text-sm font-bold mb-4">
                2
              </span>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Structure Teams &amp; Assign Roles</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Set up departments, invite HR managers, project leads, and employees, and give every member the exact portal and permissions they need.
              </p>
            </div>

            <div className="relative p-6 sm:p-8 rounded-2xl border border-slate-200 bg-slate-50/60">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-teal-600 text-white text-sm font-bold mb-4">
                3
              </span>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Deliver Projects &amp; Scale Hiring</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Run sprint boards, review daily progress reports, resolve team blockers fast, and grow your workforce through the integrated careers portal.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Role Workspaces Preview */}
      <section className="py-14 sm:py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16">
            <h2 className="text-xs uppercase tracking-wider font-bold text-teal-600">Unified Experience</h2>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Purpose-Built Portals for Every Role
            </p>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Each team member sees only the tools, metrics, and workflows relevant to their daily responsibilities.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="border border-slate-200 rounded-xl p-6 bg-white shadow-sm">
              <Building className="w-8 h-8 text-teal-600 mb-4" />
              <h4 className="font-bold text-slate-900 mb-1">Company Owner</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Company workspace setup, subscription management, team hierarchy, executive KPIs, and compliance audit trails.
              </p>
            </div>
            <div className="border border-slate-200 rounded-xl p-6 bg-white shadow-sm">
              <Users className="w-8 h-8 text-teal-600 mb-4" />
              <h4 className="font-bold text-slate-900 mb-1">HR Manager</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Employee onboarding, department directories, leave visibility, job postings, and candidate applicant tracking.
              </p>
            </div>
            <div className="border border-slate-200 rounded-xl p-6 bg-white shadow-sm">
              <Layers className="w-8 h-8 text-teal-600 mb-4" />
              <h4 className="font-bold text-slate-900 mb-1">Project Manager</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sprint planning, task assignments, daily work report approvals, deadline extension reviews, and blocker resolution.
              </p>
            </div>
            <div className="border border-slate-200 rounded-xl p-6 bg-white shadow-sm">
              <CheckCircle className="w-8 h-8 text-teal-600 mb-4" />
              <h4 className="font-bold text-slate-900 mb-1">Employee</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Clear personal task queue, quick daily work report submissions, blocker escalations, and real-time updates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-14 sm:py-16 bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Ready to Bring Structure and Clarity to Your Company Operations?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Set up your company workspace, invite your team, and start managing projects, HR, and daily workflows in minutes.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm sm:text-base transition-colors inline-flex items-center justify-center space-x-2"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/careers"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl border border-slate-700 hover:border-slate-500 text-slate-200 font-semibold text-sm sm:text-base transition-colors text-center"
            >
              Browse Careers Portal
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

function Building(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
      <path d="M9 22v-4h6v4" />
      <path d="M8 6h.01" />
      <path d="M16 6h.01" />
      <path d="M12 6h.01" />
      <path d="M12 10h.01" />
      <path d="M12 14h.01" />
      <path d="M16 10h.01" />
      <path d="M16 14h.01" />
      <path d="M8 10h.01" />
      <path d="M8 14h.01" />
    </svg>
  );
}
