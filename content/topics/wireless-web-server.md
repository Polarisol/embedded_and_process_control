# A Web Page on the Board

The board can be a tiny **web server**. Any phone or computer opens the page in a regular browser, with no app to install, and uses it to read sensors and press buttons on the board.

## How it works

The browser sends a **request** for a page, such as `/` (the home page) or `/on`. The board runs the function that belongs to that page and sends back the **HTML** for the browser to show:

![Tapping ON in the phone's browser asks the board for /on. Inside server.handleClient(), the board finds that /on belongs to handleOn(), turns the LED on and sends the page back as HTML. The page shows LED is ON, the light reading, and ON and OFF buttons](assets/wireless/web-request.svg)

There are two ways to reach the board:

![Left: on the same network, the phone and the board are both connected to the home router, and the phone opens http://192.168.1.50. Right: as a hotspot, the board makes its own Wi-Fi network called Nano-ESP32, the phone joins it and opens http://192.168.4.1](assets/wireless/web-two-ways.svg)

| | Same network | The board's hotspot |
|---|---|---|
| The board... | Joins your Wi-Fi: `WiFi.begin()` | Makes its own Wi-Fi: `WiFi.softAP()` |
| The phone opens | The address the board prints, e.g. `http://192.168.1.50` | Always `http://192.168.4.1` |
| Good for | Home and lab | Anywhere, even with no router at all |

## The code

The `WebServer` library comes with the board. The steps:

1. Connect to Wi-Fi (or start a hotspot).
2. Tell the server which function answers which page: `server.on("/", handleRoot)`.
3. Start the server: `server.begin()`.
4. Call `server.handleClient()` in **every** `loop()`. That is where the requests are answered.

```c
#include <WiFi.h>
#include <WebServer.h>

WebServer server(80);    // 80 is the normal port for web pages
bool ledOn = false;

// The home page: build the HTML and send it
void handleRoot() {
  String html = "<!DOCTYPE html><html><head>";
  html += "<meta name='viewport' content='width=device-width'>";   // looks right on phones
  html += "<meta http-equiv='refresh' content='3'>";               // reload every 3 seconds
  html += "<title>Nano ESP32</title></head><body style='font-family:sans-serif'>";
  html += "<h1>Nano ESP32</h1>";
  html += "<p>LED is <b>" + String(ledOn ? "ON" : "OFF") + "</b></p>";
  html += "<p>Light: " + String(analogRead(A0)) + "</p>";
  html += "<p><a href='/on'><button>ON</button></a> ";
  html += "<a href='/off'><button>OFF</button></a></p>";
  html += "</body></html>";
  server.send(200, "text/html", html);   // 200 means "OK, here is the page"
}

// The pages /on and /off do their job, then send the browser back to the home page
void handleOn() {
  ledOn = true;
  digitalWrite(LED_BUILTIN, HIGH);
  server.sendHeader("Location", "/");
  server.send(303);
}

void handleOff() {
  ledOn = false;
  digitalWrite(LED_BUILTIN, LOW);
  server.sendHeader("Location", "/");
  server.send(303);
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_BUILTIN, OUTPUT);

  WiFi.begin("MyWiFi", "password");
  while (WiFi.status() != WL_CONNECTED) delay(250);
  Serial.print("Open http://");
  Serial.println(WiFi.localIP());

  server.on("/", handleRoot);
  server.on("/on", handleOn);
  server.on("/off", handleOff);
  server.begin();
}

void loop() {
  server.handleClient();   // answer the browser. Don't use long delay()s here!
}
```

Upload, open the Serial Monitor, and type the address it prints into the browser of a phone or computer **on the same Wi-Fi**.

## The board as a hotspot

To make the board its own Wi-Fi network, replace the three Wi-Fi lines in `setup()` with:

```c
  WiFi.softAP("Nano-ESP32", "12345678");   // network name, password (at least 8 characters)
  Serial.print("Join Nano-ESP32 and open http://");
  Serial.println(WiFi.softAPIP());          // 192.168.4.1
```

On the phone, open the Wi-Fi settings and join **Nano-ESP32**. The phone may warn that this network has **no internet**: choose to stay connected. Then open `http://192.168.4.1`.

> - Type `http://`, not `https://`. The board doesn't do the secure version, and some browsers try it first.
> - The page is built anew on every request, so `analogRead()` always shows the current value. The `refresh` line reloads the page every 3 seconds.
> - Keep `loop()` fast. While the board is stuck in a `delay()`, nobody gets a page. Use `millis()` for timing (see **Timing with millis()** in the [Microcontrollers](topic.html?id=microcontrollers) unit).

## Summary

- `WebServer server(80)` makes the board a web server. Any browser can use it.
- `server.on("/page", function)` connects a page to the function that answers it. `server.send(200, "text/html", html)` sends the page.
- Call `server.handleClient()` in every `loop()`, and avoid long delays.
- **Same network:** `WiFi.begin()`, then open the address from `WiFi.localIP()`.
- **Hotspot:** `WiFi.softAP(name, password)`, join it, and open `http://192.168.4.1`.
