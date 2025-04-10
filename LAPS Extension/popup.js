document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("getPassword").addEventListener("click", () => {
        const deviceName = document.getElementById("deviceName").value;
        const status = document.getElementById("status");
        const passwordDisplay = document.getElementById("passwordDisplay");

        status.innerText = "";
        passwordDisplay.value = "";

        if (!deviceName) {
            status.innerText = "Please enter a device name.";
            return;
        }

        chrome.runtime.sendMessage(
            { action: "getLAPS", deviceName },
            (response) => {
                if (response) {
                    if (response.success) {
                        status.innerText = "Password retrieved successfully.";
                        passwordDisplay.value = response.password;
                    } else {
                        status.innerText = `Error: ${response.error}`;
                    }
                } else {
                    status.innerText = "Error: No response received.";
                }
            }
        );
    });
});
