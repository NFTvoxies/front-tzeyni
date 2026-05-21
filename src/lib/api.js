const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

export async function loginUser(email, password) {
  const res = await fetch(`${BASE_URL}/users/sign_in`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user: { email, password } }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Email ou mot de passe incorrect');
  }

  const authHeader = res.headers.get('Authorization');
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

  return { token, user: data.data };
}

export async function registerUser(userData, backendRole) {
  const res = await fetch(`${BASE_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user: {
        email: userData.email,
        password: userData.password,
        password_confirmation: userData.passwordConfirmation,
        first_name: userData.firstName,
        last_name: userData.lastName,
        sex: userData.sex,
        number: userData.number,
      },
      role: { name: backendRole },
    }),
  });

  const data = await res.json();

  if (!res.ok) {
    const message = data.errors?.[0] || data.message || "L'inscription a échoué";
    throw new Error(message);
  }

  return data;
}

export async function createProAccount(data, accessToken) {
  const res = await fetch(`${BASE_URL}/api/v1/pro_accounts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ pro_account: data }),
  });

  const json = await res.json();

  if (!res.ok) {
    const message = json.errors?.[0] || json.message || "La création du salon a échoué";
    throw new Error(message);
  }

  return json;
}

export async function logoutUser(accessToken) {
  await fetch(`${BASE_URL}/users/sign_out`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });
}
