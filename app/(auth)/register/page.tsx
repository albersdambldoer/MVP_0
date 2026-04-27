import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Create account",
};

export default function RegisterPage() {
  return (
    <div className="w-full max-w-sm py-8">
      <RegisterForm />
    </div>
  );
}
