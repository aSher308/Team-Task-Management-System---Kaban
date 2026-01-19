import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../api/services';
import { useNavigate, Link } from 'react-router-dom';

const Login: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const data = await authService.login({ email, password });
            login(data.token, { id: data.id, username: data.username, email: data.email, role: data.role });
            navigate('/');
        } catch (err: any) {
            const errorMessage = typeof err.response?.data === 'string'
                ? err.response.data
                : err.response?.data?.title || 'Invalid email or password';
            setError(errorMessage);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 p-4">
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 p-8 rounded-2xl shadow-2xl w-full max-w-md text-white">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold mb-2">Welcome Back</h1>
                    <p className="text-blue-100">Sign in to manage your projects</p>
                </div>

                {error && <div className="bg-red-500/20 border border-red-500/50 text-red-100 p-3 mb-6 rounded-lg text-sm text-center">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-blue-100 mb-1">Email Address</label>
                        <input
                            type="email"
                            className="w-full bg-white/10 border border-blue-300/30 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400 text-white placeholder-blue-200 transition"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-blue-100 mb-1">Password</label>
                        <input
                            type="password"
                            className="w-full bg-white/10 border border-blue-300/30 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400 text-white placeholder-blue-200 transition"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-white text-blue-600 font-bold py-3 rounded-lg hover:bg-blue-50 transition shadow-lg transform hover:-translate-y-0.5"
                    >
                        Sign In
                    </button>
                </form>
                <div className="mt-6 text-center text-sm text-blue-200">
                    Don't have an account? <Link to="/register" className="text-white hover:underline font-semibold">Sign up</Link>
                </div>
            </div>
        </div>
    );
};

export default Login;
