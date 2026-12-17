import type { SupabaseClient } from "@supabase/supabase-js";
import { clean, type Progress } from "./progress";

/** Optional sign-in. It is switched on by the settings in .env.local; see the README. */
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL,
  KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const NAMES = { google: "Google", facebook: "Facebook", apple: "Apple" };
export type Provider = keyof typeof NAMES;
export const PROVIDERS = (process.env.NEXT_PUBLIC_SIGN_IN_WITH ?? "google")
  .split(",")
  .map((p) => p.trim())
  .filter((p): p is Provider => Object.hasOwn(NAMES, p));
export const providerName = (p: Provider) => NAMES[p];
export const cloudReady = Boolean(URL && KEY);

let client: Promise<SupabaseClient> | undefined;
const connect = () =>
  (client ??= import("@supabase/supabase-js").then(({ createClient }) => createClient(URL!, KEY!)));
export interface User {
  id: string;
  name: string;
}

export const cloud = {
  /** Calls back now and whenever the player signs in or out. Returns a function that stops it. */
  watch(onUser: (user: User | null) => void): () => void {
    let stopped = false,
      stop = () => {};
    void connect().then((c) => {
      if (stopped) return;
      const { data } = c.auth.onAuthStateChange((_, session) =>
        onUser(
          session
            ? {
                id: session.user.id,
                name: session.user.user_metadata.full_name ?? session.user.email ?? "Player",
              }
            : null,
        ),
      );
      stop = () => data.subscription.unsubscribe();
    });
    return () => {
      stopped = true;
      stop();
    };
  },
  async signIn(provider: Provider) {
    const { error } = await (
      await connect()
    ).auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + location.pathname } });
    if (error) throw error;
  },
  async signOut() {
    await (await connect()).auth.signOut();
  },
  async load(user: User): Promise<Progress | null> {
    const { data, error } = await (
      await connect()
    )
      .from("progress")
      .select("data")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw error;
    return data ? clean(data.data) : null;
  },
  async save(user: User, progress: Progress) {
    const { error } = await (
      await connect()
    )
      .from("progress")
      .upsert({ user_id: user.id, data: { ...progress, games: {} }, updated_at: new Date().toISOString() });
    if (error) throw error;
  },
  /** Removes the player's account and their saved progress. */
  async deleteAccount() {
    const c = await connect(),
      { error } = await c.rpc("delete_my_account");
    if (error) throw error;
    await c.auth.signOut({ scope: "local" });
  },
};
