import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';

const Register = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phoneNumber: '',
    password: '',
    role: 'MEMBER' // Default role
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', formData);
      navigate('/login');
    } catch (err) {
      console.error("Registration error:", err);
      if (err.response) {
        setError(err.response.data.message || t('Registration failed.', 'Registration failed.'));
      } else if (err.request) {
        setError(t('No response from server. Please check your connection.', 'No response from server. Please check your connection.'));
      } else {
        setError(t('Error: ', 'Error: ') + err.message);
      }
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Left Side - Brand/Visual */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary flex-col justify-center items-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-bl from-green-800 to-primary opacity-90"></div>
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-secondary"></div>
        <div className="absolute bottom-2 left-0 right-0 h-2 bg-accent"></div>
        
        <div className="relative z-10 text-center px-10">
          <h1 className="text-5xl font-bold text-white mb-4">{t('Join ShebaBoard', 'Join ShebaBoard')}</h1>
          <p className="text-xl text-green-100">
            {t('Start managing your projects efficiently today.', 'Start managing your projects efficiently today.')}
          </p>
        </div>
        
        {/* Decorative Circles */}
        <div className="absolute bottom-10 left-10 w-24 h-24 bg-secondary rounded-full opacity-20 blur-xl"></div>
        <div className="absolute top-20 right-20 w-40 h-40 bg-accent rounded-full opacity-20 blur-xl"></div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 bg-white">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="lg:hidden text-center mb-8">
            <h2 className="text-3xl font-bold text-primary">{t('ShebaBoard', 'ShebaBoard')}</h2>
          </div>

          <div>
            <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
              {t('Create your account', 'Create your account')}
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              {t('Already have an account?', 'Already have an account?')}{' '}
              <Link to="/login" className="font-medium text-primary hover:text-green-700">
                {t('Sign in', 'Sign in')}
              </Link>
            </p>
          </div>

          <div className="mt-8">
            <div className="mt-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="bg-red-50 border-l-4 border-accent p-4">
                    <div className="flex">
                      <div className="ml-3">
                        <p className="text-sm text-red-700">{error}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                    {t('Username', 'Username')}
                  </label>
                  <div className="mt-1">
                    <input
                      id="username"
                      name="username"
                      type="text"
                      required
                      value={formData.username}
                      onChange={handleChange}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    {t('Email address', 'Email address')}
                  </label>
                  <div className="mt-1">
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">
                    {t('Phone Number', 'Phone Number')}
                  </label>
                  <div className="mt-1">
                    <input
                      id="phoneNumber"
                      name="phoneNumber"
                      type="tel"
                      autoComplete="tel"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    {t('Password', 'Password')}
                  </label>
                  <div className="mt-1">
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                    {t('Role', 'Role')}
                  </label>
                  <div className="mt-1">
                    <select
                      id="role"
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                    >
                      <option value="MEMBER">{t('Member', 'Member')}</option>
                      <option value="ADMIN">{t('Admin', 'Admin')}</option>
                      <option value="MODERATOR">{t('Moderator', 'Moderator')}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition duration-150 ease-in-out"
                  >
                    {t('Register', 'Register')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
