# דף אינטרנט על הכרטיס

הכרטיס יכול להיות **שרת אינטרנט** קטנטן. כל טלפון או מחשב פותחים את הדף בדפדפן רגיל, בלי להתקין שום אפליקציה, ומשתמשים בו כדי לקרוא חיישנים וללחוץ על כפתורים בכרטיס.

## איך זה עובד

הדפדפן שולח **בקשה** (request) לדף, למשל `/` (דף הבית) או `/on`. הכרטיס מריץ את הפונקציה ששייכת לדף הזה ושולח בחזרה את ה-**HTML** שהדפדפן יציג:

![לחיצה על ON בדפדפן של הטלפון מבקשת מהכרטיס את ‎/on. בתוך server.handleClient()‎, הכרטיס מוצא ש-‎/on שייך ל-handleOn()‎, מדליק את הנורית ושולח את הדף בחזרה כ-HTML. הדף מראה LED is ON, את קריאת האור, וכפתורי ON ו-OFF](assets/wireless/web-request.svg)

יש שתי דרכים להגיע לכרטיס:

![משמאל: באותה רשת, הטלפון והכרטיס מחוברים שניהם לנתב הביתי, והטלפון פותח את http://192.168.1.50. מימין: כנקודה חמה, הכרטיס יוצר רשת Wi-Fi משלו בשם Nano-ESP32, הטלפון מצטרף אליה ופותח את http://192.168.4.1](assets/wireless/web-two-ways.svg)

| | באותה רשת | דרך הנקודה החמה של הכרטיס |
|---|---|---|
| הכרטיס... | מתחבר ל-Wi-Fi שלכם: `WiFi.begin()` | יוצר Wi-Fi משלו: `WiFi.softAP()` |
| הטלפון פותח | את הכתובת שהכרטיס מדפיס, למשל `http://192.168.1.50` | תמיד `http://192.168.4.1` |
| מתאים ל | בית ומעבדה | כל מקום, גם בלי נתב בכלל |

## הקוד

ספריית `WebServer` מגיעה עם הכרטיס. השלבים:

1. מתחברים ל-Wi-Fi (או מפעילים נקודה חמה).
2. אומרים לשרת איזו פונקציה עונה על איזה דף: `server.on("/", handleRoot)`.
3. מפעילים את השרת: `server.begin()`.
4. קוראים ל-`server.handleClient()` ב**כל** `loop()`. שם הבקשות מקבלות תשובה.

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

העלו, פתחו את ה-Serial Monitor, והקלידו את הכתובת שהוא מדפיס בדפדפן של טלפון או מחשב **שמחוברים לאותו Wi-Fi**.

## הכרטיס כנקודה חמה

כדי שהכרטיס ייצור רשת Wi-Fi משלו, החליפו את שלוש שורות ה-Wi-Fi ב-`setup()` בשורות האלה:

```c
  WiFi.softAP("Nano-ESP32", "12345678");   // network name, password (at least 8 characters)
  Serial.print("Join Nano-ESP32 and open http://");
  Serial.println(WiFi.softAPIP());          // 192.168.4.1
```

בטלפון, פתחו את הגדרות ה-Wi-Fi והצטרפו לרשת **Nano-ESP32**. ייתכן שהטלפון יזהיר שלרשת הזו **אין אינטרנט**: בחרו להישאר מחוברים. אחר כך פתחו את `http://192.168.4.1`.

> - הקלידו `http://`, לא `https://`. הכרטיס לא תומך בגרסה המאובטחת, ויש דפדפנים שמנסים אותה קודם.
> - הדף נבנה מחדש בכל בקשה, ולכן `analogRead()` תמיד מראה את הערך הנוכחי. השורה עם `refresh` טוענת את הדף מחדש כל 3 שניות.
> - שמרו על `loop()` מהירה. כל עוד הכרטיס תקוע ב-`delay()`, אף אחד לא מקבל דף. השתמשו ב-`millis()` לתזמון (ראו **תזמון עם millis()‎** ביחידה [מיקרו-בקרים](topic.html?id=microcontrollers)).

## סיכום

- `WebServer server(80)` הופכת את הכרטיס לשרת אינטרנט. כל דפדפן יכול להשתמש בו.
- `server.on("/page", function)` מחברת דף לפונקציה שעונה עליו. `server.send(200, "text/html", html)` שולחת את הדף.
- קראו ל-`server.handleClient()` בכל `loop()`, והימנעו מהשהיות ארוכות.
- **באותה רשת:** `WiFi.begin()`, ואז פותחים את הכתובת מ-`WiFi.localIP()`.
- **נקודה חמה:** `WiFi.softAP(name, password)`, מצטרפים אליה, ופותחים את `http://192.168.4.1`.
