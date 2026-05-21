import { toast } from "sonner";

export const authToasts = {
  loginSuccess(name: string) {
    toast.success("Login successful", {
      description: `Welcome back, ${name}!`,
      duration: 4000,
    });
  },
  loginFailed(message: string) {
    toast.error("Login failed", {
      description: message,
      duration: 4000,
    });
  },
  signupSuccess() {
    toast.success("Account created", {
      description: "Your account is ready. Please log in with your email and password.",
      duration: 5000,
    });
  },
  signupFailed(message: string) {
    toast.error("Signup failed", {
      description: message,
      duration: 4000,
    });
  },
  logoutSuccess() {
    toast.success("Logged out", {
      description: "You have been logged out successfully.",
      duration: 4000,
    });
  },
  guestMode() {
    toast.info("Guest mode", {
      description: "Sign up to earn and redeem rewards.",
      duration: 4000,
    });
  },
};
