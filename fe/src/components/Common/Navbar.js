import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../utils/auth';

export const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-[#4b2e05] text-[#f9f5f0] shadow-md">
      <div className="container mx-auto flex justify-between items-center py-3 px-6">
        {/* Logo */}
        <Link
          to="/"
          className="text-2xl font-semibold tracking-wide hover:text-[#d9b99b] transition-colors"
        >
          ☕ Cafe Harmony
        </Link>

        {/* Menu */}
        <div className="space-x-4 flex items-center">
          {user ? (
            <>
              <span className="italic">Xin chào, {user.sub}</span>
              {isAdmin ? (
                <Link
                  to="/admin"
                  className="hover:text-[#d9b99b] transition-colors"
                >
                  Quản lý
                </Link>
              ) : (
                <Link
                  to="/user"
                  className="hover:text-[#d9b99b] transition-colors"
                >
                  Trang của bạn
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="hover:text-[#d9b99b] transition-colors"
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="hover:text-[#d9b99b] transition-colors"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="hover:text-[#d9b99b] transition-colors"
              >
                Đăng ký
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};
