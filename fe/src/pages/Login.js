import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Coffee, Lock, User } from 'lucide-react';
import { authAPI } from '../services/api';
import { useAuth } from '../utils/auth';
import { jwtDecode } from 'jwt-decode';


const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await authAPI.login(data);
      const token = response.data.token;

      // Lưu token vào AuthProvider
      login(token);

      // Decode token mới nhận để lấy role
      const decoded = jwtDecode(token);
      const role = decoded.role || 'USER';
      console.log('Role sau login:', role);

      if (role.toUpperCase() === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/user');
      }

    } catch (error) {
      alert('Đăng nhập thất bại: ' + (error.response?.data?.message || 'Lỗi không xác định'));
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#cbb89d] to-[#8d7966]">
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-[#f6f0e7]/90 backdrop-blur-md p-8 rounded-2xl shadow-lg w-96 border border-[#d9c7a5]"
      >
        <div className="flex items-center justify-center mb-4">
          <Coffee className="w-8 h-8 text-[#8d6e63]" />
          <h2 className="text-2xl font-bold text-[#5d4037] ml-2">Coffee Login</h2>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-4 relative">
            <User className="absolute left-3 top-3.5 text-[#8d6e63]" size={20} />
            <input
              {...register('username', { required: 'Vui lòng nhập tên đăng nhập' })}
              type="text"
              placeholder="Tên đăng nhập"
              className="w-full pl-10 p-3 border border-[#d9c7a5] rounded-md bg-[#fffdf9] focus:outline-none focus:ring-2 focus:ring-[#a1887f]"
            />
            {errors.username && (
              <p className="text-red-500 text-sm mt-1">{errors.username.message}</p>
            )}
          </div>

          <div className="mb-6 relative">
            <Lock className="absolute left-3 top-3.5 text-[#8d6e63]" size={20} />
            <input
              {...register('password', { required: 'Vui lòng nhập mật khẩu' })}
              type="password"
              placeholder="Mật khẩu"
              className="w-full pl-10 p-3 border border-[#d9c7a5] rounded-md bg-[#fffdf9] focus:outline-none focus:ring-2 focus:ring-[#a1887f]"
            />
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
            )}
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={loading}
            className="w-full bg-[#6f4e37] text-white p-3 rounded-md hover:bg-[#5d4037] transition-all font-semibold"
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </motion.button>
        </form>

        <p className="text-center mt-4 text-sm text-[#5d4037]">
          Chưa có tài khoản?{' '}
          <a href="/register" className="text-[#8d6e63] hover:underline">
            Đăng ký
          </a>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
