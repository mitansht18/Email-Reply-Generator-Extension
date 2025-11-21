chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === "GENERATE_EMAIL") {

        fetch("http://localhost:8080/api/email/generate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(msg.payload)
        })
        .then(res => res.text())
        .then(data => {
            sendResponse({ success: true, data: data });
        })
        .catch(err => {
            console.error("API error:", err);
            sendResponse({ success: false, error: err.toString() });
        });

        return true;  // REQUIRED to allow async response
    }
});
