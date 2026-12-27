import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import API from "../api";
import { describeError } from "../errors";
import Field from "./Field";
import Logo from "./Logo";

const SHORTEST_PASSWORD = 8;

const sample = [
  { stage: "Applied", cards: 3 },
  { stage: "Interview", cards: 2 },
  { stage: "Offer", cards: 1 },
  { stage: "Rejected", cards: 1 },
];

function checkForm({ name, email, password }, isRegister) {
  const errors = {};
  if (isRegister && !name.trim()) errors.name = "Enter your name.";
  if (!/^\S+@\S+$/.test(email.trim())) errors.email = "Enter your email address.";
  if (!password) errors.password = "Enter your password.";
  else if (isRegister && password.length < SHORTEST_PASSWORD) {
    errors.password = `Use at least ${SHORTEST_PASSWORD} characters.`;
  }
  return errors;
}

function Login({ onSignIn }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    document.title = isRegister ? "Create an account · Job Tracker" : "Log in · Job Tracker";
  }, [isRegister]);

  useEffect(() => {
    formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [errors]);

  const change = (event) => {
    const { name, value } = event.target;
    setForm((values) => ({ ...values, [name]: value }));
  };

  const switchMode = () => {
    setIsRegister(!isRegister);
    setForm((values) => ({ ...values, password: "" }));
    setErrors({});
    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = checkForm(form, isRegister);
    setErrors(found);
    setMessage("");
    if (Object.keys(found).length) return;

    const email = form.email.trim();
    let registered = false;
    setBusy(true);
    try {
      if (isRegister) {
        await API.post("/register", { name: form.name.trim(), email, password: form.password });
        registered = true;
      }
      const { data } = await API.post("/login", { email, password: form.password });
      if (registered) toast.success("Account created");
      onSignIn(data.token);
    } catch (error) {
      // Never log the form: it holds a password.
      const wrongLogin = error.response?.status === 401;
      const { message: text, fields } = describeError(error);
      if (registered) {
        setIsRegister(false);
        setMessage("Your account is ready. Log in to continue.");
      } else {
        setErrors(fields);
        setMessage(wrongLogin ? "The email or password is incorrect." : text);
      }
      setBusy(false);
    }
  };

  const action = isRegister ? "Create account" : "Log in";

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] md:grid-cols-2 md:grid-rows-1">
      <div className="flex flex-col bg-night px-5 py-5 text-white md:justify-between md:p-10">
        <Logo />
        <div className="hidden max-w-md md:block">
          <div className="mb-10 flex items-start gap-3" aria-hidden="true">
            {sample.map(({ stage, cards }) => (
              <div key={stage} data-stage={stage} className="grid flex-1 gap-2">
                <span className="h-1.5 rounded-full bg-(--stage-solid)" />
                {Array.from({ length: cards }, (_, index) => (
                  <span key={index} className="grid gap-1.5 rounded-md bg-night-soft p-3">
                    <span className="h-1.5 w-3/4 rounded-full bg-white/70" />
                    <span className="h-1.5 w-1/2 rounded-full bg-white/30" />
                  </span>
                ))}
              </div>
            ))}
          </div>
          <p className="text-4xl font-bold tracking-tight text-balance">Know where every application stands.</p>
          <p className="mt-4 text-lg text-white/80">
            Stages, dates, notes and links for your whole job search, on one board.
          </p>
        </div>
        <span className="hidden md:block" />
      </div>

      <main className="flex items-start justify-center px-5 py-10 md:items-center">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-bold tracking-tight">{isRegister ? "Create your account" : "Log in"}</h1>
          <p className="mt-2 text-muted">
            {isRegister ? "Already have an account?" : "No account yet?"}{" "}
            <button type="button" onClick={switchMode} disabled={busy} className="font-semibold text-action underline underline-offset-4">
              {isRegister ? "Log in" : "Register"}
            </button>
          </p>

          <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-8 grid gap-5">
            {isRegister && (
              <Field label="Name" error={errors.name}>
                {(control) => <input {...control} name="name" autoComplete="name" value={form.name} onChange={change} />}
              </Field>
            )}
            <Field label="Email" error={errors.email}>
              {(control) => (
                <input {...control} type="email" name="email" autoComplete="email" value={form.email} onChange={change} />
              )}
            </Field>
            <Field
              label="Password"
              error={errors.password}
              hint={isRegister ? `At least ${SHORTEST_PASSWORD} characters.` : undefined}
            >
              {(control) => (
                <span className="relative block">
                  <input
                    {...control}
                    className="control pr-18"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    value={form.password}
                    onChange={change}
                  />
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label="Show password"
                    onClick={() => setShowPassword(!showPassword)}
                    className="button-text absolute inset-y-1 right-1 text-action"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </span>
              )}
            </Field>

            <div role="alert" className="empty:hidden">
              {message && <p className="rounded-lg bg-white p-3 font-medium text-danger ring-1 ring-danger/40">{message}</p>}
            </div>

            <button type="submit" disabled={busy} className="button button-primary">
              {busy ? "One moment…" : action}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default Login;
