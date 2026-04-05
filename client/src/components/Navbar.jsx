import { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, LayoutDashboard, FileText, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClasses = ({ isActive }) =>
    `flex items-center px-3 py-2 rounded-md text-sm font-medium transition ${
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
    }`;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo Brand */}
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <LayoutDashboard className="text-white h-5 w-5" />
            </div>
            <span className="font-bold text-xl text-slate-900 tracking-tight">FinDashboard</span>
          </div>

          {/* Nav Links */}
          <nav className="hidden md:flex space-x-1">
            <NavLink to="/" className={navLinkClasses}>
              <LayoutDashboard className="h-4 w-4 mr-2" />
              Dashboard
            </NavLink>
            
            {(user?.role === 'Admin' || user?.role === 'Analyst') && (
              <NavLink to="/records" className={navLinkClasses}>
                <FileText className="h-4 w-4 mr-2" />
                Records
              </NavLink>
            )}
          </nav>

          {/* User & Logout */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm text-slate-600 bg-slate-50 py-1.5 px-3 rounded-full border border-slate-200">
              <User className="h-4 w-4 text-indigo-500" />
              <span className="font-medium">{user?.name}</span>
              <span className="text-xs px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-700 font-bold ml-1">{user?.role}</span>
            </div>
            
            <button
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-red-600 transition rounded-md hover:bg-red-50"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
