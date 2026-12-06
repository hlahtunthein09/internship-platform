import assert from 'node:assert/strict';
import { createServerClient } from '@supabase/ssr';

export const base = process.env.VS05_BASE_URL ?? 'http://127.0.0.1:3000';
export async function login(key) {
  const email = process.env[`VS03_${key}_EMAIL`];
  const slug = {STUDENT_A:'student-a',STUDENT_B:'student-b',ADMIN:'admin'}[key];
  assert.ok(slug); assert.equal(email,`vs03.${slug}@example.invalid`);
  const jar = new Map();
  const client = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: { getAll: () => [...jar].map(([name, value]) => ({name, value})),
      setAll: values => values.forEach(({name,value}) => value ? jar.set(name,value) : jar.delete(name)) }
  });
  const {data,error} = await client.auth.signInWithPassword({email,password:process.env[`VS03_${key}_PASSWORD`]});
  assert.ifError(error);
  assert.equal(data.user.app_metadata?.synthetic,true);
  assert.equal(data.user.app_metadata?.demo_identity,`vs03-${slug}-v1`);
  return {client,jar,id:data.user.id};
}
export async function request(path, session, method = 'GET', input, headers = {}) {
  return fetch(new URL(path,base), {method,redirect:'manual',signal:AbortSignal.timeout(25000),headers:{
    ...(session ? {cookie:[...session.jar].map(([k,v]) => `${k}=${encodeURIComponent(v)}`).join('; ')} : {}),
    ...(method !== 'GET' ? {origin:base,'content-type':'application/json'} : {}), ...headers
  }, ...(input === undefined ? {} : {body:JSON.stringify(input)})});
}
export async function json(path, session, status = 200, method = 'GET', input, headers) {
  const response = await request(path,session,method,input,headers);
  assert.equal(response.status,status);
  assert.ok(response.headers.get('cache-control')?.includes('no-store'));
  const payload = await response.json();
  assert.ok(!/author_id|admin_notes|app_metadata|user_metadata/.test(JSON.stringify(payload)));
  return payload.data ?? payload.error;
}
