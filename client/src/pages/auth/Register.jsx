import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { registerSchema } from "../../schemas/auth.schema.js";
import { useAuth } from "../../context/AuthContext.jsx";

import Input from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";

const Register = () => {
  const navigate = useNavigate();

  const { register: registerAccount } = useAuth();

  const {
    register,
    handleSubmit,
    setError,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm({
    resolver: zodResolver(registerSchema),

    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      organizationName: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      await registerAccount({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        organizationName: data.organizationName,
        password: data.password,
      });

      toast.success("Account created successfully!");

      navigate("/dashboard", {
        replace: true,
      });
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Unable to create your account. Please try again.";

      setError("root", {
        type: "server",
        message,
      });

      toast.error(message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-lg">

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            InsightOS
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Create your workspace
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
          >

            {errors.root && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {errors.root.message}
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">

              <Input
                id="firstName"
                label="First name"
                type="text"
                placeholder="John"
                autoComplete="given-name"
                error={errors.firstName?.message}
                {...register("firstName")}
              />

              <Input
                id="lastName"
                label="Last name"
                type="text"
                placeholder="Doe"
                autoComplete="family-name"
                error={errors.lastName?.message}
                {...register("lastName")}
              />

            </div>

            <Input
              id="email"
              label="Work email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />

            <Input
              id="organizationName"
              label="Organization"
              type="text"
              placeholder="Acme Inc."
              autoComplete="organization"
              error={errors.organizationName?.message}
              {...register("organizationName")}
            />

            <Input
              id="password"
              label="Password"
              type="password"
              placeholder="At least 8 characters"
              autoComplete="new-password"
              error={errors.password?.message}
              {...register("password")}
            />

            <Input
              id="confirmPassword"
              label="Confirm password"
              type="password"
              placeholder="Repeat your password"
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />

            <Button
              type="submit"
              loading={isSubmitting}
            >
              Create workspace
            </Button>

          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-slate-900 hover:underline"
            >
              Sign in
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
};

export default Register;