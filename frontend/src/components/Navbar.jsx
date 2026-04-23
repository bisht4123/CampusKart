import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  const navItemClass = ({ isActive }) =>
    `relative pb-1 transition-colors ${
      isActive ? "text-blue-700 font-medium" : "text-slate-700 hover:text-blue-700"
    }`;

  return (
    <>
      <nav className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-blue-600">CampusKart</Link>
          <div className="flex items-center gap-4 text-sm">
          <NavLink to="/" end className={navItemClass}>
            {({ isActive }) => (
              <>
                Home
                {isActive && <span className="absolute -bottom-1 left-0 h-0.5 w-full bg-blue-600 rounded-full" />}
              </>
            )}
          </NavLink>
          {user && (
            <>
              <NavLink to="/add-product" className={navItemClass}>
                {({ isActive }) => (
                  <>
                    Add Product
                    {isActive && <span className="absolute -bottom-1 left-0 h-0.5 w-full bg-blue-600 rounded-full" />}
                  </>
                )}
              </NavLink>
              <NavLink to="/requests" className={navItemClass}>
                {({ isActive }) => (
                  <>
                    Requests
                    {isActive && <span className="absolute -bottom-1 left-0 h-0.5 w-full bg-blue-600 rounded-full" />}
                  </>
                )}
              </NavLink>
              <NavLink to="/chat" className={navItemClass}>
                {({ isActive }) => (
                  <>
                    Chat
                    {isActive && <span className="absolute -bottom-1 left-0 h-0.5 w-full bg-blue-600 rounded-full" />}
                  </>
                )}
              </NavLink>
              <NavLink to="/profile" className={navItemClass}>
                {({ isActive }) => (
                  <>
                    Profile
                    {isActive && <span className="absolute -bottom-1 left-0 h-0.5 w-full bg-blue-600 rounded-full" />}
                  </>
                )}
              </NavLink>
            </>
          )}
          {user ? (
            <button className="bg-slate-900 text-white px-3 py-1 rounded" onClick={handleLogout}>Logout</button>
          ) : (
            <>
              <Link className="border border-slate-300 text-slate-700 px-3 py-1 rounded" to="/signup">Signup</Link>
              <Link className="bg-blue-600 text-white px-3 py-1 rounded" to="/login">Login</Link>
            </>
          )}
          </div>
        </div>
      </nav>

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-lg border border-slate-200 p-5">
            <h3 className="text-lg font-semibold text-slate-900">Confirm Logout</h3>
            <p className="text-sm text-slate-600 mt-2">Are you sure you want to logout?</p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                className="px-4 py-2 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                onClick={cancelLogout}
              >
                No
              </button>
              <button
                className="px-4 py-2 rounded-md bg-slate-900 text-white hover:bg-slate-800"
                onClick={confirmLogout}
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
