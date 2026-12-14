
let latestReadings = {};

export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        // Receive sensor data
        if (url.pathname === "/api/data" &&
            request.method === "POST") {

            try {
                const data = await request.json();

                if (!data.node || !data.readings ||
                    typeof data.readings !== "object") {
                    return Response.json(
                        { error: "Invalid sensor data" },
                        { status: 400 }
                    );
                }

                latestReadings[data.node] = {
                    readings: data.readings,
                    updated: new Date().toISOString()
                };

                return Response.json({
                    success: true,
                    node: data.node
                });

            } catch {
                return Response.json(
                    { error: "Invalid JSON" },
                    { status: 400 }
                );
            }
        }

        // Get all sensor data
        if (url.pathname === "/api/latest") {
            return Response.json(latestReadings);
        }

        // Serve the website
        return env.ASSETS.fetch(request);
    }
};
