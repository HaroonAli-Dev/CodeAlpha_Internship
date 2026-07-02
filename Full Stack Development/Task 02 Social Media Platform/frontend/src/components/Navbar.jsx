import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User, Home } from 'lucide-react';

export default function Navbar() {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="nav-brand">SOCIALIZE</Link>
            <div className="nav-links">
                {token ? (
                    <>
                        <Link to="/" title="Home"><Home size={20} /></Link>
                        <Link to={`/profile/${user.username}`} title="Profile"><User size={20} /></Link>
                        <button onClick={handleLogout} title="Logout"><LogOut size={20} /></button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register" className="btn" style={{ padding: '0.4rem 1rem' }}>Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
}
