import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';

const Login = ({ setIsAuthenticated }) => {
  const { t } = useLanguage();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/auth/login', { username, password });
      const token = response.data.jwt;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify({
        id: response.data.id,
        username: response.data.username,
        email: response.data.email,
        role: response.data.role
      }));
      setIsAuthenticated(true);
      navigate('/dashboard');
    } catch (err) {
      console.error("Login error:", err);
      if (err.response) {
        setError(err.response.data.message || t('Login failed.', 'Login failed.'));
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
        <div className="absolute inset-0 bg-gradient-to-br from-green-800 to-primary opacity-90"></div>
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-secondary"></div>
        <div className="absolute bottom-2 left-0 right-0 h-2 bg-accent"></div>
        
        <div className="relative z-10 text-center px-10">
          <h1 className="text-5xl font-bold text-white mb-4">{t('ShebaBoard', 'ShebaBoard')}</h1>
          <p className="text-xl text-green-100">
            {t('Empowering Ethiopian Projects with Modern Management Tools.', 'Empowering Ethiopian Projects with Modern Management Tools.')}
          </p>
        </div>
        
        {/* Decorative Circles */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-secondary rounded-full opacity-20 blur-xl"></div>
        <div className="absolute bottom-20 right-20 w-32 h-32 bg-accent rounded-full opacity-20 blur-xl"></div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 bg-white">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="lg:hidden text-center mb-8">
            <h2 className="text-3xl font-bold text-primary">{t('ShebaBoard', 'ShebaBoard')}</h2>
          </div>
          
          <div>
            <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
              {t('Welcome back', 'Welcome back')}
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              {t('Or', 'Or')}{' '}
              <Link to="/register" className="font-medium text-primary hover:text-green-700">
                {t('create a new account', 'create a new account')}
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
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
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
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition duration-150 ease-in-out"
                  >
                    {t('Sign in', 'Sign in')}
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

export default Login;
