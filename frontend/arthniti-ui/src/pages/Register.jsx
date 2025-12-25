import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BarChart2, ArrowRight, Mail, Lock, User } from "lucide-react";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Card from "../components/ui/Card";
import authService from "../services/auth.service";

const Register = () => {
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            await authService.register({ name, email, password });
            // Assuming successful registration logs the user in or we redirect to login
            // auth.service.js implementation of register stores the token if present
            // so we can redirect to dashboard or login. 
            // Let's redirect to dashboard if token is stored, or login if not.
            const token = localStorage.getItem("token");
            if (token) {
                navigate("/dashboard");
            } else {
                navigate("/");
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Registration failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        // Force light mode on register page
        <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-primary-50 via-white to-secondary-50 h-screen">
            <div className="flex items-center justify-center w-full px-4">
                <Card glass className="w-full max-w-md p-8 md:p-10 !bg-white/80 !border-slate-100">
                    <div className="mb-8 text-center">
                        <div className="flex justify-center mb-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-lg">
                                <BarChart2 className="h-7 w-7" />
                            </div>
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900">Create Account</h2>
                        <p className="mt-2 text-sm text-slate-500">Join ArthNiti and master your finances</p>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 text-red-500 text-sm rounded-lg text-center">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleRegister} className="space-y-6">
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Full Name</label>
                                <Input
                                    type="text"
                                    placeholder="Tushar"
                                    icon={<User className="h-5 w-5" />}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Email Address</label>
                                <Input
                                    type="email"
                                    placeholder="arthniti@user.com"
                                    icon={<Mail className="h-5 w-5" />}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Password</label>
                                <Input
                                    type="password"
                                    placeholder="••••••••"
                                    icon={<Lock className="h-5 w-5" />}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <Button type="submit" className="w-full" size="lg" disabled={loading}>
                            {loading ? "Creating Account..." : (
                                <>
                                    Create Account
                                    <ArrowRight className="ml-2 h-5 w-5" />
                                </>
                            )}
                        </Button>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-sm text-slate-600">
                            Already have an account?{" "}
                            <Link to="/" className="font-semibold text-primary-600 hover:text-primary-500">
                                Sign In
                            </Link>
                        </p>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Register;
