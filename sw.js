
/* =====================================
   MEDIALERT - SERVICE WORKER
   Android + Desktop Notifications
===================================== */

// Install
self.addEventListener("install", (event) => {
    self.skipWaiting();
});

// Activate
self.addEventListener("activate", (event) => {
    event.waitUntil(self.clients.claim());
});

// Receive push notifications
self.addEventListener("push", (event) => {
    let data = {
        title: "MediAlert Reminder",
        body: "It's time to take your medicine.",
        url: "./"
    };

    if (event.data) {
        try {
            data = {
                ...data,
                ...event.data.json()
            };
        } catch (error) {
            data.body = event.data.text();
        }
    }

    const options = {
        body: data.body,
        icon: "./icon-192.png",
        badge: "./icon-192.png",
        tag: "medialert-reminder",
        renotify: true,
        vibrate: [200, 100, 200],
        data: {
            url: data.url || "./"
        },
        actions: [
            {
                action: "open",
                title: "Open MediAlert"
            }
        ]
    };

    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

// Notification click
self.addEventListener("notificationclick", (event) => {
    event.notification.close();

    const targetUrl =
        event.notification.data?.url || "./";

    event.waitUntil(
        self.clients.matchAll({
            type: "window",
            includeUncontrolled: true
        }).then((clients) => {
            for (const client of clients) {
                if ("focus" in client) {
                    client.navigate(targetUrl);
                    return client.focus();
                }
            }

            return self.clients.openWindow(targetUrl);
        })
    );
});

// Close notification
self.addEventListener("notificationclose", () => {
    // Notification closed by user
});
