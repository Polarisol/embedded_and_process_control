# Sending Data over Wi-Fi

The Nano ESP32 has Wi-Fi built in. Once it joins a network, it is a device like any other there: it gets an **IP address**, and it can talk TCP with your computer, just like the apps in the [TCP/IP](topic.html?id=tcp-ip) unit. No wires, and no extra hardware.

![A Wi-Fi router in the middle. The laptop (192.168.1.20) and the Nano ESP32 (192.168.1.50) are both connected to it by Wi-Fi, so they are on the same network and can send each other text lines over TCP port 5000](assets/wireless/wifi-network.svg)

## Step 1: join the network

```c
#include <WiFi.h>

const char *WIFI_NAME = "MyWiFi";
const char *WIFI_PASS = "password";

void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_NAME, WIFI_PASS);

  Serial.print("Connecting");
  while (WiFi.status() != WL_CONNECTED) {   // usually takes 1 to 5 seconds
    delay(250);
    Serial.print(".");
  }
  Serial.print("\nConnected! My address is ");
  Serial.println(WiFi.localIP());           // e.g. 192.168.1.50
}

void loop() {
}
```

Open the Serial Monitor and write down the address it prints. You will need it.

If it never connects:

- The ESP32 works only on **2.4 GHz** Wi-Fi, not on 5 GHz.
- Networks with a **login page** (many school and hotel networks) won't work. Turn on your **phone's hotspot** and connect both the board and the computer to it.
- The name and the password are case-sensitive.

## Step 2: who connects to whom?

TCP always has a **server** that waits and a **client** that connects to it. The board can be either one:

![Top: the board is the client and connects to the PySide server on the computer at 192.168.1.20:5000. Bottom: the board is the server, listening on port 5000, and the PySide client on the computer connects to 192.168.1.50:5000](assets/wireless/wifi-client-server.svg)

| The board is... | Use it when | You need |
|-----------------|-------------|----------|
| A **client** | The board **reports** to one computer (sensor readings, a log) | The computer's address |
| A **server** | A computer or phone **asks** the board for things or sends it commands | The board's address |

## The board as a client

The board connects to the server app from **TCP/IP Server in PySide6** and sends a reading every second. Lines that the server sends back are printed:

```c
#include <WiFi.h>

WiFiClient client;
unsigned long lastSend = 0;

void setup() {
  Serial.begin(115200);
  WiFi.begin("MyWiFi", "password");
  while (WiFi.status() != WL_CONNECTED) delay(250);
}

void loop() {
  if (!client.connected()) {                  // not connected (yet)? try again
    client.connect("192.168.1.20", 5000);     // the COMPUTER's address
    delay(1000);
    return;
  }

  if (millis() - lastSend >= 1000) {          // every second, without delay()
    lastSend = millis();
    client.println("light=" + String(analogRead(A0)));
  }

  while (client.available()) {                // the server answered
    String line = client.readStringUntil('\n');
    Serial.println("server says: " + line);
  }
}
```

## The board as a server

Now the board waits on port 5000, and the client app from **TCP/IP Client in PySide6** connects to it (set `HOST` to the board's address). The board understands the same commands as in **Serial in Arduino**:

```c
#include <WiFi.h>

WiFiServer server(5000);    // listen on port 5000
WiFiClient client;          // the computer that is connected to us

void setup() {
  Serial.begin(115200);
  pinMode(LED_BUILTIN, OUTPUT);
  WiFi.begin("MyWiFi", "password");
  while (WiFi.status() != WL_CONNECTED) delay(250);
  Serial.println(WiFi.localIP());   // give this address to the client
  server.begin();
}

void loop() {
  if (!client.connected()) {
    client = server.accept();       // a new client? (empty if none is waiting)
    return;
  }

  while (client.available()) {
    String cmd = client.readStringUntil('\n');
    cmd.trim();                     // remove '\r' and spaces
    if (cmd == "LED ON") {
      digitalWrite(LED_BUILTIN, HIGH);
      client.println("ok");
    } else if (cmd == "LED OFF") {
      digitalWrite(LED_BUILTIN, LOW);
      client.println("ok");
    } else if (cmd == "LIGHT?") {
      client.println(analogRead(A0));
    } else {
      client.println("unknown: " + cmd);
    }
  }
}
```

> `WiFiClient` works just like `Serial`: `print()`, `println()`, `available()`, `read()` and `readStringUntil()` are all there. Everything you learned about text protocols in the [Serial Com.](topic.html?id=serial-communication) unit works here too.

## Summary

- `WiFi.begin(name, password)` joins a network. Wait for `WL_CONNECTED`, then `WiFi.localIP()` gives the board's address.
- Use **2.4 GHz** Wi-Fi without a login page. A phone hotspot always works.
- **Client:** `client.connect(computerAddress, port)`, then `println()` to send.
- **Server:** `WiFiServer server(port)`, `server.begin()`, and `server.accept()` in `loop()` to get the client.
- Send text lines, exactly as on the serial port.
