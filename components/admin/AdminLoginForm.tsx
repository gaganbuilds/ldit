"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button, Card, ErrorMessage, FormField, Input } from "@/components/ui";

export interface AdminLoginFormProps {
  initialError?: string | null;
}

export function AdminLoginForm({ initialError }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(initialError ?? null);
  const [isLoading, setIsLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isLoading) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter both your email address and password.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Unable to sign in. Please try again.");
        return;
      }

      router.replace("/admin/dashboard");
    } catch {
      setError(
        "An unexpected error occurred while signing in. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md p-6 sm:p-8">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {error && (
          <ErrorMessage
            variant="banner"
            title="Authentication Failed"
            message={error}
          />
        )}

        <FormField id="admin-email" label="Admin Email" required>
          <Input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="admin@learndepthacademy.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
          />
        </FormField>

        <FormField id="admin-password" label="Password" required>
          <Input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
          />
        </FormField>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isLoading}
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? "Signing in..." : "Sign in to Admin Portal"}
        </Button>
      </form>
    </Card>
  );
}
