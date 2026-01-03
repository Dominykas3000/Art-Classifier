import { useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import type { Location } from "react-router-dom";
import api from "../api";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../constants";

const LOGIN_URL = "api/token/";

type LocationState = {
  from?: Location;
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState)?.from?.pathname || "/art/new";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    if (!username.trim() || !password) {
      setErrorMsg("Enter username and password.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await api.post(LOGIN_URL, {
        username: username.trim(),
        password,
      });

      const data: { access: string; refresh: string } = res.data;
      localStorage.setItem(ACCESS_TOKEN, data.access);
      localStorage.setItem(REFRESH_TOKEN, data.refresh);
      navigate(from, { replace: true });
    } catch (e) {
      if (axios.isAxiosError(e)) {
        const detail =
          typeof e.response?.data === "string"
            ? e.response.data
            : e.response?.data?.detail;
        setErrorMsg(detail || `Login failed (HTTP ${e.response?.status})`);
      } else {
        setErrorMsg(e instanceof Error ? e.message : "Login failed.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bordered-container">
      <div className="flex flex-col items-center gap-6">
        <div className="w-full max-w-md rounded-lg border border-base-black/20 bg-white p-6 shadow-lg">
          <h2 className="mb-4">Login</h2>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              Username
              <input
                name="username"
                type="text"
                placeholder="Your username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold">
              Password
              <input
                name="password"
                type="password"
                placeholder="Your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
              />
            </label>

            {errorMsg ? (
              <p className="text-sm text-red-600">{errorMsg}</p>
            ) : null}

            <button
              type="submit"
              className="btn-primary w-fit disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Login;
