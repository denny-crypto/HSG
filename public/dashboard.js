
async function updateDashboard() {
    const connection = document.getElementById("connection");
    const devices = document.getElementById("devices");

    try {
        const response = await fetch("/api/latest");

        if (!response.ok) {
            throw new Error("Server error");
        }

        const data = await response.json();

        connection.textContent = "● Connected to HSG Cloud";

        devices.replaceChildren();

        const names = Object.keys(data);

        if (names.length === 0) {
            devices.textContent = "Waiting for sensor devices...";
            return;
        }

        for (const node of names) {
            const device = data[node];

            const card = document.createElement("section");
            card.className = "device";

            const title = document.createElement("h3");
            title.textContent = node;
            card.appendChild(title);

            for (const [name, value] of Object.entries(device.readings)) {
                const reading = document.createElement("div");
                reading.className = "reading";

                const label = document.createElement("div");
                label.textContent = name;

                const number = document.createElement("div");
                number.className = "value";
                number.textContent = value;

                reading.append(label, number);
                card.appendChild(reading);
            }

            const time = document.createElement("div");
            time.className = "time";
            time.textContent = "Last update: " + device.updated;

            card.appendChild(time);
            devices.appendChild(card);
        }

    } catch (error) {
        connection.textContent = "● Connection failed";
        devices.textContent = "Cannot connect to HSG Cloud.";
    }
}

updateDashboard();
setInterval(updateDashboard, 2000);
