// listener/listeningForum.js
const { io } = require("socket.io-client");

class SocketIOListener {
  constructor(url, client, options = {}) {
    this.url = url;
    this.client = client; // Store client reference
    this.options = options;
    this.socket = null;
    this.listeners = {};
  }

  connect(clientId, apiKey) {
    this.options.auth = { clientId, apiKey };
    this.socket = io(this.url, this.options);

    this.socket.on("connect", () => {
      console.log("A kapcsolat létre lett hozva.");
    });

    this.socket.on("disconnect", () => {
      console.log("A kapcsolat le lett zárva.");
    });

    this.socket.on("error", (error) => {
      console.error("A kapcsolat során hiba lépett fel:", error);
    });
  }

  addListener(eventName, callback) {
    if (typeof callback !== "function") {
      throw new Error("Listener-nek egy függvénynek kell lennie");
    }

    if (!this.listeners[eventName]) {
      this.listeners[eventName] = [];
      this.socket.on(eventName, (...args) => {
        this.listeners[eventName].forEach((listener) => {
          try {
            listener(...args, this.client); // Pass client to callback
          } catch (error) {
            console.error(`Hiba a listenerben: ${eventName}:`, error);
          }
        });
      });
    }

    this.listeners[eventName].push(callback);
  }

  removeListener(eventName, callback) {
    if (this.listeners[eventName]) {
      this.listeners[eventName] = this.listeners[eventName].filter(
        (listener) => listener !== callback
      );
      if (this.listeners[eventName].length === 0) {
        this.socket.off(eventName);
        delete this.listeners[eventName];
      }
    }
  }

  removeAllListeners(eventName) {
    if (this.listeners[eventName]) {
      this.socket.off(eventName);
      delete this.listeners[eventName];
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.listeners = {};
    }
  }
}

module.exports = SocketIOListener;
