import { randomBytes } from "node:crypto";

export const demoEmail = "vs02.senior@example.invalid";
export const demoMarker = "vs02-practice-senior-v1";

export async function resolveDemoAuthor(admin) {
  for (let page = 1; ; page++) {
    const { data, error } = await admin.listUsers({ page, perPage: 100 });
    if (error) throw new Error("Auth lookup failed; no seed executed");
    const user = data.users.find(user => user.email?.toLowerCase() === demoEmail);
    if (user) {
      if (user.app_metadata?.synthetic !== true || user.app_metadata?.demo_identity !== demoMarker) {
        throw new Error("Demo identity collision: trusted synthetic designation missing");
      }
      return user.id;
    }
    if (data.users.length < 100) break;
  }
  const { data, error } = await admin.createUser({
    email: demoEmail,
    password: randomBytes(32).toString("base64url"),
    email_confirm: true,
    app_metadata: { synthetic: true, demo_identity: demoMarker },
  });
  if (error || !data.user) throw new Error("Demo account creation failed; resolve outcome before retrying");
  return data.user.id;
}

export function experienceSql(source, authorId) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(authorId)) {
    throw new Error("Invalid Auth identifier");
  }
  if (source.split("current_setting('vs02.author_id')").length !== 2) {
    throw new Error("Unexpected seed input contract");
  }
  const begin = source.search(/^begin;/m);
  if (begin < 0) throw new Error("Seed transaction missing");
  // A positional CLI argument beginning with -- is parsed as an option.
  // Discard only the file header; retain the entire reviewed transaction.
  return source.slice(begin).replace("begin;", `begin;\nset local vs02.author_id = '${authorId}';`);
}
