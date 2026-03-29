const BASE_URL = "http://localhost:8000/api/v1";

export async function sendChatMessage(message, role = "retail_investor", history = []) {
  const res = await fetch(`${BASE_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, role, history }),
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function getUserProfile() {
    const res = await fetch(`${BASE_URL}/users/me`);
    if (!res.ok) throw new Error("Could not fetch user profile");
    return res.json();
}

export async function getPortfolioByRole(role) {
    const res = await fetch(`${BASE_URL}/portfolio/${role}`);
    if (!res.ok) throw new Error(`Could not fetch ${role} portfolio`);
    return res.json();
}
