import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 flex flex-col justify-center py-8 sm:py-12 px-4 sm:px-6 lg:px-8 overflow-x-hidden">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center space-x-2.5">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-teal-500 flex items-center justify-center text-white font-extrabold text-xl sm:text-2xl shadow-lg shadow-teal-500/20">
            W
          </div>
          <span className="text-xl sm:text-2xl font-bold tracking-tight text-white">WorkSphere</span>
        </Link>
        <div className="mt-2 flex items-center justify-center space-x-1.5 text-xs text-teal-400 font-medium">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Multi-Tenant Enterprise Isolation</span>
        </div>
      </div>

      <div className="mt-6 sm:mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-6 px-5 sm:py-8 sm:px-10 shadow-2xl rounded-2xl border border-slate-100">
          <Outlet />
        </div>
        <div className="mt-6 text-center text-[11px] sm:text-xs text-slate-400 px-2">
          WorkSphere SaaS Engine &bull; Spring Cloud API Gateway &bull; Dual-Identity Security
        </div>
      </div>
    </div>
  );
};
