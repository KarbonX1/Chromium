const CLIENT_ID = "Put your client id here"; // Replace with your actual client ID
const TENANT_ID = "Put your tenant id here"; // Use "common" for multi-tenant apps
const REDIRECT_URI = chrome.identity.getRedirectURL();
const AUTH_BASE_URL = `https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/authorize`;
const SCOPES = "Device.Read.All DeviceLocalCredential.Read.All"

let accessToken = null;

async function interactiveLogin() {
    const authUrl = `${AUTH_BASE_URL}?client_id=${encodeURIComponent(CLIENT_ID)}&response_type=token&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&scope=${encodeURIComponent(SCOPES)}&response_mode=fragment&prompt=select_account`;

    return new Promise((resolve, reject) => {
        console.log("Auth URL:", authUrl); // Debug logging

        chrome.identity.launchWebAuthFlow(
            {
                url: authUrl,
                interactive: true
            },
            (redirectUrl) => {
                if (chrome.runtime.lastError) {
                    console.error("Auth Error:", chrome.runtime.lastError);
                    return reject(chrome.runtime.lastError.message);
                }

                console.log("Redirect URL:", redirectUrl); // Debug logging

                try {
                    const urlParams = new URLSearchParams(new URL(redirectUrl).hash.slice(1));
                    accessToken = urlParams.get("access_token");

                    if (!accessToken) {
                        console.error("No access token in response");
                        return reject("Failed to obtain access token");
                    }

                    console.log("Token obtained successfully");
                    resolve(accessToken);
                } catch (error) {
                    console.error("Token extraction error:", error);
                    reject(error.message);
                }
            }
        );
    });
}

/**
 * Makes an authenticated fetch request
 * @param {string} url - The URL to fetch
 * @param {Object} options - The fetch options
 * @param {Object} [options.headers] - The headers for the fetch request
 * @returns {Promise<Response>} The fetch response
 */
async function authenticatedFetch(url, options = {}) {
    if (!accessToken) {
        try {
            await interactiveLogin();
        } catch (error) {
            console.error("Login failed:", error);
            throw new Error("Failed to authenticate");
        }
    }

    // Merge existing headers with authorization header
    const headers = options.headers 
        ? { ...options.headers, Authorization: `Bearer ${accessToken}` }
        : { Authorization: `Bearer ${accessToken}` };

    return fetch(url, {
        ...options,
        headers,
    });
}

chrome.runtime.onMessage.addListener((message, _, sendResponse) => {
    if (message.action === "getLAPS") {
        console.log('Starting LAPS password fetch for device:', message.deviceName);
        handleGetLAPS(message.deviceName, sendResponse);
        return true; // Keep the message channel open
    }
});

async function handleGetLAPS(deviceName, sendResponse) {
    try {
        const deviceId = await fetchDeviceId(deviceName);
        const password = await fetchLAPSPassword(deviceId);
        sendResponse({ success: true, password });
    } catch (error) {
        console.error('Error in getLAPS:', error); // Debug log
        sendResponse({ success: false, error: error.message || "Unknown error occurred" });
    }
}

async function fetchDeviceId(deviceName) {
    const deviceResponse = await authenticatedFetch(
        `https://graph.microsoft.com/v1.0/devices?$filter=displayName eq '${deviceName}'`
    );
    const deviceData = await deviceResponse.json();
    console.log('Device response:', deviceData); // Debug log

    if (!deviceData.value || deviceData.value.length === 0) {
        throw new Error("Device not found");
    }

    return deviceData.value[0].deviceId;
}

function decodeBase64(base64) {
    return atob(base64);
}

async function fetchLAPSPassword(deviceId) {
    const lapsResponse = await authenticatedFetch(
        `https://graph.microsoft.com/beta/directory/deviceLocalCredentials/${deviceId}?$select=credentials`
    );
    const lapsData = await lapsResponse.json();
    console.log('LAPS response:', lapsData); // Debug log

    if (!lapsData.credentials[0].passwordBase64) {
        throw new Error("Password not found");
    }

    return decodeBase64(lapsData.credentials[0].passwordBase64);



    // function getMostRecentCredential(credentials) {
    //     if (!credentials || credentials.length === 0) {
    //         throw new Error("No credentials found");
    //     }

    //     // Assuming the first credential is the most recent one
    //     return credentials[0].passwordBase64;
    // }

    // async function fetchLAPSPassword(deviceId) {
    //     const lapsResponse = await authenticatedFetch(
    //         `https://graph.microsoft.com/beta/directory/deviceLocalCredentials/${deviceId}?$select=credentials`
    //     );
    //     const lapsData = await lapsResponse.json();
    //     console.log('LAPS response:', lapsData); // Debug log

    //     if (!lapsData || !lapsData.value || lapsData.value.length === 0) {
    //         throw new Error("Credentials not found");
    //     }

    //     //const mostRecentCredential = getMostRecentCredential();
    //     const decodedPassword = decodeBase64(lapsData.credentials[0].passwordBase64);

    //     return decodedPassword;
    // }
    
}
