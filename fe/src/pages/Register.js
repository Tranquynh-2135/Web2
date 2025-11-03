import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { authAPI } from '../services/api';
import { useAuth } from '../utils/auth';

const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await authAPI.register(data);
      login(response.data.token);
      navigate('/user');
    } catch (error) {
      alert('Register thất bại: ' + (error.response?.data?.message || 'Lỗi không xác định'));
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5efe6]">
      <div className="bg-[#fff8f0] p-8 rounded-2xl shadow-lg w-96 border border-[#d6ccc2]">
        <h2 className="text-3xl font-semibold mb-6 text-center text-[#6b4f4f]">
          Đăng ký tài khoản ☕
        </h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <input
              {...register('username', { required: 'Username bắt buộc' })}
              type="text"
              placeholder="Tên đăng nhập"
              className="w-full p-3 border border-[#c9ada7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b08968] bg-[#fffdf8]"
            />
            {errors.username && (
              <p className="text-red-500 text-sm mt-1">{errors.username.message}</p>
            )}
          </div>

          <div>
            <input
              {...register('password', {
                required: 'Password bắt buộc',
                minLength: { value: 6, message: 'Ít nhất 6 ký tự' },
              })}
              type="password"
              placeholder="Mật khẩu"
              className="w-full p-3 border border-[#c9ada7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b08968] bg-[#fffdf8]"
            />
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#b08968] hover:bg-[#a47148] text-white p-3 rounded-lg font-medium transition-all duration-200"
          >
            {loading ? 'Đang đăng ký...' : 'Đăng ký'}
          </button>
        </form>

        <p className="text-center mt-5 text-[#6b4f4f]">
          Đã có tài khoản?{' '}
          <Link to="/login" className="text-[#a47148] hover:underline font-medium">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
