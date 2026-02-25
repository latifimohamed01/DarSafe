import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await axios.post('http://localhost:5000/api/authRoutes/login', {
                username,
                password
            });

            const { token, user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            console.log('Login successful!', user);
            navigate('/dashboard');

        } catch (err) {
            console.error('Login error:', err);
            setError(
                err.response?.data?.message ||
                'Login failed. Please check your credentials.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            background: 'linear-gradient(135deg, #0a1a2a 0%, #1a3a4a 100%)',
            position: 'relative',
            overflow: 'hidden',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
        }}>
            {/* Decorative elements - gold accents */}
            <div style={{
                position: 'absolute',
                top: '-10%',
                right: '-5%',
                width: '300px',
                height: '300px',
                background: 'radial-gradient(circle, rgba(255,215,0,0.1) 0%, transparent 70%)',
                borderRadius: '50%',
                zIndex: 0
            }} />
            <div style={{
                position: 'absolute',
                bottom: '-10%',
                left: '-5%',
                width: '400px',
                height: '400px',
                background: 'radial-gradient(circle, rgba(255,215,0,0.1) 0%, transparent 70%)',
                borderRadius: '50%',
                zIndex: 0
            }} />

            {/* Login Card */}
            <div style={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                borderRadius: '20px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3), 0 0 0 2px rgba(255,215,0,0.3) inset',
                padding: '40px',
                width: '100%',
                maxWidth: '420px',
                position: 'relative',
                zIndex: 1,
                border: '1px solid rgba(255,215,0,0.3)'
            }}>
                {/* Logo centered */}
                <div style={{
                    textAlign: 'center',
                    marginBottom: '30px'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'center',
                        marginBottom: '5px'
                    }}>
                        <span style={{
                            fontSize: '48px',
                            fontWeight: '800',
                            color: '#0a1a2a',
                            letterSpacing: '2px',
                            textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
                        }}>
                            BBL
                        </span>
                        <span style={{
                            fontSize: '42px',
                            fontWeight: '400',
                            color: '#FFD700',
                            marginLeft: '5px',
                            textShadow: '1px 1px 2px rgba(0,0,0,0.2)',
                            fontFamily: '"Noto Serif SC", "SimSun", serif'
                        }}>
                        </span>
                    </div>
                    <div style={{
                        fontSize: '16px',
                        color: '#0a1a2a',
                        letterSpacing: '2px',
                        textTransform: 'uppercase',
                        fontWeight: '300',
                        borderTop: '1px solid rgba(255,215,0,0.5)',
                        borderBottom: '1px solid rgba(255,215,0,0.5)',
                        padding: '8px 0',
                        display: 'inline-block'
                    }}>
                        promotion immobilière
                    </div>
                </div>

                {/* Error message */}
                {error && (
                    <div style={{
                        padding: '12px',
                        backgroundColor: '#fee',
                        border: '1px solid #fcc',
                        borderRadius: '8px',
                        marginBottom: '20px',
                        color: '#c00',
                        textAlign: 'center'
                    }}>
                        {error}
                    </div>
                )}

                {/* Login form */}
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            color: '#0a1a2a',
                            fontWeight: '500',
                            fontSize: '14px'
                        }}>
                            Username
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                border: '2px solid #e0e0e0',
                                borderRadius: '10px',
                                fontSize: '15px',
                                transition: 'all 0.3s ease',
                                outline: 'none',
                                backgroundColor: '#f8f9fa',
                                ...(loading ? { opacity: 0.7, cursor: 'not-allowed' } : {})
                            }}
                            onFocus={(e) => e.target.style.borderColor = '#FFD700'}
                            onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                            required
                            disabled={loading}
                            placeholder="Enter username"
                        />
                    </div>

                    <div style={{ marginBottom: '25px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            color: '#0a1a2a',
                            fontWeight: '500',
                            fontSize: '14px'
                        }}>
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                border: '2px solid #e0e0e0',
                                borderRadius: '10px',
                                fontSize: '15px',
                                transition: 'all 0.3s ease',
                                outline: 'none',
                                backgroundColor: '#f8f9fa',
                                ...(loading ? { opacity: 0.7, cursor: 'not-allowed' } : {})
                            }}
                            onFocus={(e) => e.target.style.borderColor = '#FFD700'}
                            onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                            required
                            disabled={loading}
                            placeholder="Enter password"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '14px',
                            background: loading ? '#ccc' : 'linear-gradient(135deg, #0a1a2a 0%, #1a3a4a 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            fontSize: '16px',
                            fontWeight: '600',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            transition: 'all 0.3s ease',
                            boxShadow: loading ? 'none' : '0 4px 15px rgba(10,26,42,0.3)',
                            marginBottom: '20px',
                            border: '1px solid rgba(255,215,0,0.3)'
                        }}
                        onMouseEnter={(e) => {
                            if (!loading) {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 6px 20px rgba(255,215,0,0.3)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (!loading) {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 4px 15px rgba(10,26,42,0.3)';
                            }
                        }}
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>

                    {/* Demo credentials */}
                    <div style={{
                        padding: '12px',
                        backgroundColor: '#f8f9fa',
                        borderRadius: '8px',
                        textAlign: 'center',
                        border: '1px dashed #FFD700'
                    }}>

                    </div>
                </form>
            </div>
        </div>
    );
}

export default Login;