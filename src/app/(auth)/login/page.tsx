
// src/app/(auth)/login/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
    const [activeTab, setActiveTab] = useState('signup');
    const { login, signup } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    // Login State
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [isLoginLoading, setIsLoginLoading] = useState(false);

    // Signup State
    const [signupFullName, setSignupFullName] = useState('');
    const [signupEmail, setSignupEmail] = useState('');
    const [signupSchool, setSignupSchool] = useState('');
    const [signupPassword, setSignupPassword] = useState('');
    const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
    const [isSignupLoading, setIsSignupLoading] = useState(false);
    
    // Profile Preview State
    const [avatarPreview, setAvatarPreview] = useState('?');
    const [namePreview, setNamePreview] = useState('Your Name');
    const [schoolPreview, setSchoolPreview] = useState('Your School');

    useEffect(() => {
        if (signupFullName) {
            const names = signupFullName.split(' ');
            let initials = '';
            if (names.length > 0) {
                initials += names[0].charAt(0).toUpperCase();
            }
            if (names.length > 1) {
                initials += names[names.length - 1].charAt(0).toUpperCase();
            }
            setAvatarPreview(initials || '?');
        } else {
            setAvatarPreview('?');
        }
        setNamePreview(signupFullName || 'Your Name');
    }, [signupFullName]);

    useEffect(() => {
        setSchoolPreview(signupSchool || 'Your School');
    }, [signupSchool]);


    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoginLoading(true);
        const { success, error } = await login(loginEmail, loginPassword);
        if (success) {
            toast({ title: "Login Successful!", description: "Redirecting to your dashboard..." });
            router.push("/");
        } else {
            toast({ title: "Login Failed", description: error, variant: "destructive" });
        }
        setIsLoginLoading(false);
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (signupPassword !== signupConfirmPassword) {
            toast({ title: "Signup Failed", description: "Passwords do not match.", variant: "destructive" });
            return;
        }
        
        if (!signupSchool) {
            toast({ title: "Signup Failed", description: "Please enter your school name.", variant: "destructive" });
            return;
        }

        setIsSignupLoading(true);

        const isTeacher = signupEmail.startsWith('g-') || !signupEmail.endsWith('@moe-dl.edu.my');
        
        const { success, error } = await signup(signupEmail, signupPassword, { 
            name: signupFullName, 
            school: signupSchool,
            role: isTeacher ? 'teacher' : 'student' 
        });

        if (success) {
            toast({ title: "Account Created!", description: "Welcome! Please choose your interests to continue." });
            router.push("/interests");
        } else {
            toast({ title: "Signup Failed", description: error, variant: "destructive" });
        }
        setIsSignupLoading(false);
    };

    return (
        <div className="flex min-h-screen items-center justify-center body-bg p-5">
            <div className="container-auth">
                {/* Welcome Section */}
                <div className="welcome-section">
                     <div className="floating-icon icon-1">
                        <i className="fas fa-book"></i>
                    </div>
                    <div className="floating-icon icon-2">
                        <i className="fas fa-graduation-cap"></i>
                    </div>
                    <div className="floating-icon icon-3">
                        <i className="fas fa-laptop-code"></i>
                    </div>

                    <div className="logo">
                        <i className="fas fa-graduation-cap floating"></i>
                        <h1>StudySphere</h1>
                    </div>
                    
                    <div className="welcome-content">
                        <h2>Join Our Community</h2>
                        <p>Connect with educators and learners across Malaysia to share knowledge and grow together.</p>
                        
                        <ul className="features">
                            <li><i className="fas fa-check-circle"></i> Permanent profile with your name and school</li>
                            <li><i className="fas fa-check-circle"></i> Access to exclusive teaching resources</li>
                            <li><i className="fas fa-check-circle"></i> Connect with educators nationwide</li>
                            <li><i className="fas fa-check-circle"></i> Share and discover best practices</li>
                        </ul>
                    </div>
                </div>

                {/* Form Section */}
                <div className="form-section">
                    <div className="form-container">
                        <div className="tabs">
                            <div className={`tab ${activeTab === 'login' ? 'active' : ''}`} onClick={() => setActiveTab('login')}>Sign In</div>
                            <div className={`tab ${activeTab === 'signup' ? 'active' : ''}`} onClick={() => setActiveTab('signup')}>Sign Up</div>
                        </div>
                        
                        {/* Login Form */}
                        <form className={`form ${activeTab === 'login' ? 'active' : ''}`} id="login" onSubmit={handleLogin}>
                            <h2 className="form-title">Welcome Back</h2>
                            <p className="form-subtitle">Sign in to your account to continue your learning journey</p>
                            <div className="input-group">
                                <i className="fas fa-envelope"></i>
                                <input type="email" placeholder="Email Address" required value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
                            </div>
                            
                            <div className="input-group">
                                <i className="fas fa-lock"></i>
                                <input type="password" placeholder="Password" required value={loginPassword} onChange={e => setLoginPassword(e.target.value)} />
                            </div>
                            
                            <div className="options">
                                <label className="remember">
                                    <input type="checkbox" /> Remember me
                                </label>
                                <a href="#" className="forgot">Forgot password?</a>
                            </div>
                            
                            <button type="submit" className="btn btn-primary" disabled={isLoginLoading}>
                                {isLoginLoading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-sign-in-alt"></i>}
                                {isLoginLoading ? 'Signing In...' : 'Sign In'}
                            </button>
                            
                            <div className="divider">or continue with</div>
                            
                            <button type="button" className="btn btn-google">
                                <i className="fab fa-google"></i> Google
                            </button>
                        </form>
                        
                        {/* Signup Form */}
                        <form className={`form ${activeTab === 'signup' ? 'active' : ''}`} id="signup" onSubmit={handleSignup}>
                            <h2 className="form-title">Create Account</h2>
                            <p className="form-subtitle">Join thousands of educators across Malaysia</p>
                            <div className="permanent-notice">
                                <i className="fas fa-info-circle"></i>
                                Your full name and school will be permanent and cannot be changed later
                            </div>
                            
                            <div className="input-group">
                                <i className="fas fa-user"></i>
                                <input type="text" id="fullName" placeholder="Full Name (Permanent)" required value={signupFullName} onChange={e => setSignupFullName(e.target.value)} />
                            </div>
                            
                           <div className="input-group">
                                <i className="fas fa-school"></i>
                                <input 
                                    type="text" 
                                    id="schoolName" 
                                    placeholder="Your School Name (Permanent)" 
                                    required 
                                    value={signupSchool} 
                                    onChange={e => setSignupSchool(e.target.value)} 
                                />
                            </div>
                            
                            <div className="input-group">
                                <i className="fas fa-envelope"></i>
                                <input type="email" placeholder="Email Address" required value={signupEmail} onChange={e => setSignupEmail(e.target.value)} />
                            </div>
                            
                            <div className="input-group">
                                <i className="fas fa-lock"></i>
                                <input type="password" placeholder="Password" required value={signupPassword} onChange={e => setSignupPassword(e.target.value)} />
                            </div>
                            
                            <div className="input-group">
                                <i className="fas fa-lock"></i>
                                <input type="password" placeholder="Confirm Password" required value={signupConfirmPassword} onChange={e => setSignupConfirmPassword(e.target.value)} />
                            </div>
                            
                            <div className="profile-preview">
                                <div className="profile-avatar" id="avatarPreview">{avatarPreview}</div>
                                <div className="profile-name" id="namePreview">{namePreview}</div>
                                <div className="profile-school" id="schoolPreview">{schoolPreview}</div>
                            </div>
                            
                            <div className="options">
                                <label className="remember">
                                    <input type="checkbox" required /> I agree to the <a href="#" className="forgot">Terms & Conditions</a>
                                </label>
                            </div>
                            
                            <button type="submit" className="btn btn-primary" disabled={isSignupLoading}>
                                {isSignupLoading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-user-plus"></i>}
                                {isSignupLoading ? 'Creating Account...' : 'Create Account'}
                            </button>
                            
                            <div className="divider">or continue with</div>
                            
                            <button type="button" className="btn btn-google">
                                <i className="fab fa-google"></i> Google
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
