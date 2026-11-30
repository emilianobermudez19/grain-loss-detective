// Cliente Supabase del servidor.
//
// Orden de llaves (de más a menos privilegio):
//   1. SUPABASE_SERVICE_ROLE_KEY — salta RLS. Ideal, pero opcional.
//   2. SUPABASE_PUBLISHABLE_KEY  — respeta RLS. Basta para que el formulario
//      guarde, gracias a la política "formulario publico inserta"
//      (drizzle/migrations/0002_captacion_insert_anonimo.sql).
//
// IMPORTANTE: `clienteServidor()` NUNCA lanza excepción. Devuelve null si no
// hay configuración usable, y quien llama decide qué hacer. Antes esto lanzaba
// un throw no capturado: cuando faltaba SUPABASE_SERVICE_ROLE_KEY el formulario
// reventaba y la solicitud del cliente se perdía sin dejar rastro
// (bug de captación, 30-nov-2026).
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './types';

export type ModoServidor = 'service_role' | 'publishable';

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith('sb_publishable_') || value.startsWith('sb_secret_');
}

function createSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }

    // New Supabase API keys are opaque strings, not bearer JWTs.
    if (isNewSupabaseApiKey(supabaseKey) && headers.get('Authorization') === `Bearer ${supabaseKey}`) {
      headers.delete('Authorization');
    }

    headers.set('apikey', supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

const env = (k: string) => (typeof process !== 'undefined' ? process.env[k]?.trim() : undefined) || '';

export type ClienteServidor = {
  client: SupabaseClient<Database>;
  modo: ModoServidor;
};

let _cache: ClienteServidor | null | undefined;

/**
 * Devuelve el cliente de servidor y con qué llave se construyó, o null si la
 * configuración no alcanza. No lanza excepción nunca.
 */
export function clienteServidor(): ClienteServidor | null {
  if (_cache !== undefined) return _cache;

  const url = env('SUPABASE_URL') || env('VITE_SUPABASE_URL');
  const serviceRole = env('SUPABASE_SERVICE_ROLE_KEY');
  const publishable = env('SUPABASE_PUBLISHABLE_KEY') || env('VITE_SUPABASE_PUBLISHABLE_KEY');

  const key = serviceRole || publishable;
  const modo: ModoServidor = serviceRole ? 'service_role' : 'publishable';

  if (!url || !key) {
    const faltan = [...(!url ? ['SUPABASE_URL'] : []), ...(!key ? ['SUPABASE_SERVICE_ROLE_KEY o SUPABASE_PUBLISHABLE_KEY'] : [])];
    console.error(`[Supabase] Falta configuración: ${faltan.join(', ')}. La solicitud no se podrá guardar en la base de datos.`);
    _cache = null;
    return null;
  }

  try {
    const client = createClient<Database>(url, key, {
      global: { fetch: createSupabaseFetch(key) },
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    });
    _cache = { client, modo };
    return _cache;
  } catch (e) {
    console.error('[Supabase] No se pudo construir el cliente de servidor:', e);
    _cache = null;
    return null;
  }
}

/** Solo para tests: olvida el cliente memorizado. */
export function _resetClienteServidor() {
  _cache = undefined;
}

// Compatibilidad con el código que ya importaba `supabaseAdmin`.
// SECURITY: solo para operaciones de servidor; nunca exponer al cliente.
// Lanza si no hay configuración, así que prefiere `clienteServidor()`.
export const supabaseAdmin = new Proxy({} as SupabaseClient<Database>, {
  get(_, prop, receiver) {
    const c = clienteServidor();
    if (!c) throw new Error('Supabase no está configurado en el servidor.');
    return Reflect.get(c.client, prop, receiver);
  },
});
