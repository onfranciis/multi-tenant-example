import 'dotenv/config';

const baseUrl = `http://localhost:${process.env.PORT ?? 3000}`;

const users = [
  { label: 'LAGOON', email: 'owner@lagoon.test', password: 'password123' },
  { label: 'HILLTOP', email: 'owner@hilltop.test', password: 'password123' },
];

const orgNames: Record<string, string> = {
  'owner@lagoon.test': 'Lagoon Bistro',
  'owner@hilltop.test': 'Hilltop Grill',
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });
  if (!res.ok) {
    throw new Error(`${init.method ?? 'GET'} ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function main() {
  console.log(`# API: ${baseUrl}\n`);

  for (const user of users) {
    const { accessToken } = await request<{ accessToken: string }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email: user.email, password: user.password }),
      },
    );
    const auth = { Authorization: `Bearer ${accessToken}` };

    const menus = await request<{ id: string }[]>('/menus', { headers: auth });
    const items = await request<{ id: string }[]>('/items', { headers: auth });

    console.log(`# ${orgNames[user.email]} (${user.email})`);
    console.log(`export ${user.label}_TOKEN="${accessToken}"`);
    console.log(`export ${user.label}_MENU_ID="${menus[0]?.id ?? ''}"`);
    console.log(`export ${user.label}_ITEM_ID="${items[0]?.id ?? ''}"`);
    console.log('');
  }

  console.log('# Example:');
  console.log(
    `# curl -H "Authorization: Bearer $LAGOON_TOKEN" ${baseUrl}/items/$LAGOON_ITEM_ID`,
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  console.error('Is the server running? Start it with: npm run start:dev');
  process.exit(1);
});
