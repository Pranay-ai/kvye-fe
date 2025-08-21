"use client"
import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { BrainCircuit, AtSign, Lock, LogIn } from 'lucide-react';
import { Input } from '../components/Input';
import Link from 'next/link';
import { loginUser } from '../api/Auth/AuthService';
import { toast } from 'react-toastify'; // ONLY import toast function
import { setUser } from '../store/userSlice';
import { useRouter, useSearchParams } from 'next/navigation';

// The main Login Page component
export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const router = useRouter();
  const search = useSearchParams();

  const handleChange = (e) => {
    const { name, value } = e.target;
    console.log(name, value);
    setFormData(prevState => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const response = await loginUser(formData.email, formData.password);
      console.log('Login response:', response);
      
      if (response.success) {
        toast.success(response.message || "Login successful!");
        // Since you're using HTTP cookies, no token handling needed
        // The server will set the authentication cookie automatically
        const payload = { user: response.user , isAuthenticated: true };
        console.log('Dispatching setUser with payload:', payload);
        dispatch(setUser(payload)); // Update Redux store with user data
        // Redirect user after successful login
        const next = search.get('next') || '/home';
        router.replace(next);
      } else {
        toast.error(response.message || "Login failed!");
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4">
      {/* NO ToastContainer here - it's in layout.js globally */}
      
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <a href="#" className="inline-flex items-center gap-2">
            <BrainCircuit className="text-sky-400 w-10 h-10" />
            <span className="text-3xl font-bold text-white">Kyvr</span>
          </a>
          <h2 className="mt-4 text-2xl font-bold text-white">Welcome back</h2>
          <p className="text-slate-400">Log in to access your workspace</p>
        </div>



        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            id="email" 
            name="email"
            type="email" 
            placeholder="Email address" 
            icon={AtSign} 
            value={formData.email} 
            onChange={handleChange} 
            required
            disabled={isLoading}
          />
          <Input 
            id="password" 
            name="password"
            type="password" 
            placeholder="Password" 
            icon={Lock} 
            value={formData.password} 
            onChange={handleChange}
            required
            disabled={isLoading}
          />
          
          <div className="flex items-center justify-between text-sm">
            <a href="#" className="font-medium text-sky-400 hover:text-sky-300">
              Forgot your password?
            </a>
          </div>

          <button
            type="submit"
            disabled={isLoading || !formData.email || !formData.password}
            className="w-full flex justify-center items-center gap-2 py-3 px-4 bg-sky-500 text-white font-semibold rounded-md hover:bg-sky-600 disabled:bg-sky-700 disabled:cursor-not-allowed transition-colors duration-300 shadow-[0_0_15px_rgba(56,189,248,0.4)]"
          >
            <LogIn className="h-5 w-5" />
            <span>{isLoading ? 'Logging in...' : 'Log In'}</span>
          </button>
        </form>

        {/* Footer link */}
        <p className="mt-8 text-center text-sm text-slate-400">
          Don't have an account?{' '}
          <Link href="/signup" className="font-medium text-sky-400 hover:text-sky-300">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
