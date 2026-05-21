import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { apiRequest } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, ArrowLeft, Copy } from "lucide-react";
import { toast } from "sonner";

type ForgotResponse = {
  message: string;
  dev?: {
    reset_token: string;
    reset_url: string;
    note: string;
  };
};

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [devLink, setDevLink] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setDevLink(null);
    try {
      const res = await apiRequest<ForgotResponse>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
        skipAuth: true,
      });
      toast.success(res.message);
      if (res.dev?.reset_url) {
        setDevLink(res.dev.reset_url);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const copyLink = () => {
    if (devLink) {
      navigator.clipboard.writeText(devLink);
      toast.success("Reset link copied");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <Sparkles className="h-8 w-8 text-primary" />
            <h1 className="font-heading text-3xl font-bold">XE Loyalty</h1>
          </div>
        </div>

        <Card className="glass border-border/50">
          <CardHeader>
            <CardTitle className="font-heading text-lg text-center">Forgot Password</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center mb-4">
              Enter your email and we will send reset instructions if an account exists.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-sm">Email</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="bg-secondary border-border"
                  required
                />
              </div>
              <Button type="submit" className="w-full gradient-primary" disabled={loading}>
                {loading ? "Sending..." : "Send Reset Link"}
              </Button>
            </form>

            {devLink && (
              <div className="mt-4 p-3 rounded-lg bg-secondary border border-border text-xs space-y-2">
                <p className="text-muted-foreground font-medium">Dev mode — reset link:</p>
                <p className="break-all text-foreground">{devLink}</p>
                <Button type="button" variant="outline" size="sm" className="w-full" onClick={copyLink}>
                  <Copy className="h-3 w-3 mr-1" /> Copy link
                </Button>
                <Button asChild variant="secondary" size="sm" className="w-full">
                  <a href={devLink}>Open reset page</a>
                </Button>
              </div>
            )}

            <p className="text-center mt-4">
              <Link to="/" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                <ArrowLeft className="h-3 w-3" /> Back to login
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
