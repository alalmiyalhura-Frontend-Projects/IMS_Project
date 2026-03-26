import type { LiveProvider, LiveEvent } from "@refinedev/core";
import Pusher from "pusher-js";

const REVERB_PORT = import.meta.env.VITE_REVERB_PORT || "8080";
const REVERB_SCHEME = import.meta.env.VITE_REVERB_SCHEME || "http";
const REVERB_HOST = import.meta.env.VITE_REVERB_HOST || "localhost";
const ENABLE_REALTIME = import.meta.env.VITE_ENABLE_REALTIME !== "false";
const REVERB_APP_KEY = import.meta.env.VITE_REVERB_APP_KEY || "local-app-key";

export const realtimeProvider = (): LiveProvider | undefined => {
  // Return undefined if realtime is disabled
  if (!ENABLE_REALTIME) {
    console.log("Realtime provider disabled");
    return undefined;
  }

  let pusher: Pusher | null = null;
  const subscribedChannels = new Map<string, any>();

  const connect = () => {
    if (pusher) {
      return pusher;
    }

    try {
      pusher = new Pusher(REVERB_APP_KEY, {
        wsHost: REVERB_HOST,
        wsPort: parseInt(REVERB_PORT),
        wssPort: parseInt(REVERB_PORT),
        forceTLS: REVERB_SCHEME === "https",
        enabledTransports: ["ws", "wss"],
        cluster: "mt1", // Required by Pusher but not used by Reverb
        disableStats: true,
      });

      pusher.connection.bind("connected", () => {
        console.log("✅ Realtime: Connected to Laravel Reverb");
      });

      pusher.connection.bind("disconnected", () => {
        console.log("⚠️ Realtime: Disconnected from Laravel Reverb");
      });

      pusher.connection.bind("error", (err: any) => {
        console.error("❌ Realtime: Connection error", err);
      });

      return pusher;
    } catch (error: Error | any) {
      console.error("Failed to create Pusher connection:", error);
      return null;
    }
  };

  return {
    subscribe: ({ channel, types, params: _params, callback }) => {
      const pusherInstance = connect();
      if (!pusherInstance) {
        console.error("Failed to connect to realtime server");
        return () => {};
      }

      // Subscribe to channel if not already subscribed
      let pusherChannel = subscribedChannels.get(channel);
      if (!pusherChannel) {
        pusherChannel = pusherInstance.subscribe(channel);
        subscribedChannels.set(channel, pusherChannel);
        console.log(`📡 Subscribed to channel: ${channel}`);
      }

      // Map of event types to listen to
      const eventTypes = types || ["*"];
      const boundEvents: string[] = [];

      eventTypes.forEach((eventType) => {
        // Laravel broadcasts events with a dot prefix (e.g., ".incident.reported")
        const eventName = eventType === "*" ? "" : `.${eventType}`;
        
        const handler = (data: any) => {
          const liveEvent: LiveEvent = {
            channel,
            type: eventType,
            payload: data,
            date: new Date(data.timestamp || Date.now()),
          };

          callback(liveEvent);
        };

        if (eventType === "*") {
          // Listen to all events on this channel
          pusherChannel.bind_global(handler);
        } else {
          pusherChannel.bind(eventName, handler);
          boundEvents.push(eventName);
        }
      });

      // Return unsubscribe function
      return () => {
        if (pusherChannel) {
          boundEvents.forEach((eventName) => {
            pusherChannel.unbind(eventName);
          });

          // If no more listeners, unsubscribe from channel
          if (Object.keys(pusherChannel.callbacks._callbacks || {}).length === 0) {
            pusherInstance?.unsubscribe(channel);
            subscribedChannels.delete(channel);
            console.log(`📴 Unsubscribed from channel: ${channel}`);
          }
        }
      };
    },

    unsubscribe: (subscription) => {
      if (typeof subscription === "function") {
        subscription();
      }
    },

    publish: (_event) => {
      // Publishing is handled server-side via Laravel events
      console.warn("Publishing from client is not supported. Use server-side events.");
      return Promise.resolve();
    },
  };
};
