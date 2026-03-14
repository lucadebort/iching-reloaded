import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOWED_ORIGINS = ["https://ichingoracle.app"];

function getCorsHeaders(req: Request) {
  const origin = req.headers.get("origin") ?? "";
  const isAllowed = ALLOWED_ORIGINS.includes(origin);
  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
  };
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }

  if (req.method !== "POST" && req.method !== "DELETE") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
    );
  }

  try {
    // Get the user's JWT from the Authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header" }),
        { status: 401, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }

    // Create a Supabase client with the user's JWT to verify identity
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    // Verify the user
    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid or expired token" }),
        { status: 401, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }

    // Use the service role client to delete the user (requires admin privileges)
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Delete all user data from every table.
    // Each table may use different column names for the user reference.
    // All tables also have ON DELETE CASCADE from auth.users as a safety net.
    const deleteOps: Array<{ table: string; column: string }> = [
      { table: "friend_requests", column: "from_user_id" },
      { table: "friend_requests", column: "to_user_id" },
      { table: "friendships", column: "user_id" },
      { table: "friendships", column: "friend_id" },
      { table: "profiles", column: "id" },
      { table: "readings", column: "user_id" },
      { table: "user_preferences", column: "user_id" },
      { table: "learning_progress", column: "user_id" },
    ];
    for (const { table, column } of deleteOps) {
      const { error: deleteError } = await adminClient
        .from(table)
        .delete()
        .eq(column, user.id);

      if (deleteError) {
        // Table may not exist yet — 404/undefined_table is OK, other errors are not
        const code = (deleteError as any).code;
        if (code && code !== "42P01") {
          console.error(`Error deleting from ${table} (${column}):`, code);
          return new Response(
            JSON.stringify({ error: "Failed to delete account data. Please try again." }),
            { status: 500, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
          );
        }
      }
    }

    // Delete the auth user
    const { error: deleteUserError } =
      await adminClient.auth.admin.deleteUser(user.id);

    if (deleteUserError) {
      console.error("Error deleting user:", deleteUserError.message);
      return new Response(
        JSON.stringify({ error: "Failed to delete account" }),
        { status: 500, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Delete account error:", error instanceof Error ? error.message : "Unknown");
    return new Response(
      JSON.stringify({ error: "An internal error occurred. Please try again." }),
      { status: 500, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
    );
  }
});
