
export async function login(email: string, password: string) {
  const res = await fetch("http://localhost/vitrinepro-api/public/login.php", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    throw new Error("Login falhou");
  }

  return res.json();
}
