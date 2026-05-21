import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLoyalty } from "@/context/LoyaltyContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const { login, loginAsGuest, signup } = useLoyalty();
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const clearFields = () => {
    setName("");
    setEmail("");
    setPassword("");
  };

  // Override browser saved credentials autofill on mount / mode switch
  useEffect(() => {
    clearFields();
    const timer = window.setTimeout(clearFields, 100);
    return () => window.clearTimeout(timer);
  }, [isSignup]);

  const handleToggleMode = () => {
    setIsSignup((prev) => !prev);
    clearFields();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignup) {
      if (await signup(name, email, password)) {
        setIsSignup(false);
        setName("");
        setEmail("");
        setPassword("");
      }
    } else {
      if (await login(email, password)) {
        window.setTimeout(() => navigate("/dashboard"), 300);
      }
    }
  };

  const handleGuest = () => {
    loginAsGuest();
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <Sparkles className="h-8 w-8 text-primary" />
            <h1 className="font-heading text-3xl font-bold">XE Loyalty</h1>
          </div>
          <p className="text-muted-foreground text-sm">Your unified loyalty & rewards platform</p>
        </div>

        <Card className="glass border-border/50">
          <CardHeader>
            <CardTitle className="font-heading text-lg text-center">
              {isSignup ? "Create Account" : "Welcome Back"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              key={isSignup ? "signup-form" : "login-form"}
              onSubmit={handleSubmit}
              className="space-y-4"
              autoComplete="off"
            >
              <input type="text" name="prevent_autofill_username" className="hidden" tabIndex={-1} aria-hidden="true" />
              <input type="password" name="prevent_autofill_password" className="hidden" tabIndex={-1} aria-hidden="true" />
              {isSignup && (
                <div className="space-y-1.5">
                  <Label className="text-sm">Full Name</Label>
                  <Input
                    name="xe-loyalty-name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="John Doe"
                    className="bg-secondary border-border"
                    autoComplete="off"
                    readOnly
                    onFocus={e => e.target.removeAttribute("readOnly")}
                    required
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <Label className="text-sm">Email</Label>
                <Input
                  type="email"
                  name="xe-loyalty-email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="enter your email"
                  className="bg-secondary border-border"
                  autoComplete="off"
                  readOnly
                  onFocus={e => e.target.removeAttribute("readOnly")}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Password</Label>
                  {!isSignup && (
                    <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                      Forgot password?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    name="xe-loyalty-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="bg-secondary border-border pr-10"
                    autoComplete={isSignup ? "new-password" : "off"}
                    readOnly
                    onFocus={e => e.target.removeAttribute("readOnly")}
                    required
                    minLength={isSignup ? 8 : 1}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full gradient-primary">
                {isSignup ? "Sign Up" : "Log In"}
              </Button>
            </form>

            <div className="mt-4 space-y-3">
              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
                <div className="relative flex justify-center"><span className="bg-card px-2 text-xs text-muted-foreground">or</span></div>
              </div>

              <Button variant="secondary" className="w-full" onClick={handleGuest}>
                Continue as Guest
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
                <button type="button" onClick={handleToggleMode} className="text-primary hover:underline">
                  {isSignup ? "Log in" : "Sign up"}
                </button>
              </p>
            </div>
          </CardContent>
        </Card>

      </motion.div>
    </div>
  );
}
