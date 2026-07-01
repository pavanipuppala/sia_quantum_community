"use client";

import { useRouter } from "next/navigation";
import { LogIn, UserPlus, Users } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

// ─── Types ────────────────────────────────────────────────────────────────────

interface LoginGateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Optional hint shown in the description, e.g. "vote", "comment", "answer" */
  action?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function LoginGateDialog({
  open,
  onOpenChange,
  action = "interact",
}: LoginGateDialogProps) {
  const router = useRouter();

  const handleLogin = () => {
    onOpenChange(false);
    router.push("/login");
  };

  const handleRegister = () => {
    onOpenChange(false);
    router.push("/register");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-sm"
        aria-labelledby="login-gate-title"
        aria-describedby="login-gate-desc"
      >
        <DialogHeader>
          {/* Icon */}
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Users className="h-6 w-6 text-primary" />
          </div>

          <DialogTitle
            id="login-gate-title"
            className="text-center text-lg font-semibold"
          >
            Login Required
          </DialogTitle>

          <DialogDescription
            id="login-gate-desc"
            className="text-center text-sm text-muted-foreground"
          >
            You need an account to{" "}
            <span className="font-medium text-foreground">{action}</span> in the
            community. It&apos;s free and takes less than a minute.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            className="w-full gap-2"
            onClick={handleLogin}
            autoFocus
            aria-label="Go to login page"
          >
            <LogIn className="h-4 w-4" />
            Login
          </Button>
          <Button
            variant="outline"
            className="w-full gap-2"
            onClick={handleRegister}
            aria-label="Go to register page"
          >
            <UserPlus className="h-4 w-4" />
            Create Account
          </Button>
          <Button
            variant="ghost"
            className="w-full text-muted-foreground"
            onClick={() => onOpenChange(false)}
            aria-label="Cancel and stay on page"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
