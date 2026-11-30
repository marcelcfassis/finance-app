import { useState } from "react";
import { apiFetch } from "./api";
import { useAuth } from "./AuthContext";

function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function signIn(): Promise<void> {
    const res = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.message);
      return;
    }
    login(data.token);
  }

  async function register(): Promise<void> {
    const res = await apiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.message);
      return;
    }
    await signIn();
  }

  return (
    <div>
      <h1>Finance App</h1>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="E-mail"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Senha"
      />
      <button onClick={signIn}>Entrar</button>
      <button onClick={register}>Cadastrar</button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export default LoginPage;
