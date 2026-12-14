
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Check that the Supabase connection details exist.
    if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY) {
      return Response.json(
        { error: "Supabase secrets are missing" },
        { status: 500 }
      );
    }

    const supabaseURL = env.SUPABASE_URL.replace(/\/$/, "");
    const tableURL = `${supabaseURL}/rest/v1/sensor_readings`;

    const headers = {
      "apikey": env.SUPABASE_SECRET_KEY,
      "Authorization": `Bearer ${env.SUPABASE_SECRET_KEY}`,
      "Content-Type": "application/json"
    };

    // Receive sensor readings and save them.
    if (url.pathname === "/api/data" && request.method === "POST") {
      try {
        const data = await request.json();

        if (
          !data.node ||
          !data.readings ||
          typeof data.readings !== "object" ||
          Array.isArray(data.readings)
        ) {
          return Response.json(
            { error: "Invalid sensor data" },
            { status: 400 }
          );
        }

        const response = await fetch(tableURL, {
          method: "POST",
          headers: {
            ...headers,
            "Prefer": "return=minimal"
          },
          body: JSON.stringify({
            node: data.node,
            readings: data.readings
          })
        });

        if (!response.ok) {
          const error = await response.text();
          return Response.json(
            { error: "Supabase insert failed", details: error },
            { status: response.status }
          );
        }

        return Response.json({
          success: true,
          node: data.node
        });

      } catch (error) {
        return Response.json(
          { error: error.message },
          { status: 400 }
        );
      }
    }

    // Get the newest reading for each sensor node.
    if (url.pathname === "/api/latest" && request.method === "GET") {
      const response = await fetch(
        `${tableURL}?select=node,readings,created_at&order=created_at.desc&limit=500`,
        { headers }
      );

      if (!response.ok) {
        const error = await response.text();
        return Response.json(
          { error: "Supabase read failed", details: error },
          { status: response.status }
        );
      }

      const rows = await response.json();
      const latest = {};

      for (const row of rows) {
        if (!latest[row.node]) {
          latest[row.node] = {
            readings: row.readings,
            updated: row.created_at
          };
        }
      }

      return Response.json(latest);
    }

    // Serve the HSG website.
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("HSG API is running.");
  }
};

};
