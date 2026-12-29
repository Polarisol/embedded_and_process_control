# שליחת נתונים ב-Wi-Fi

ל-Nano ESP32 יש Wi-Fi מובנה. ברגע שהוא מתחבר לרשת, הוא מכשיר כמו כל מכשיר אחר בה: הוא מקבל **כתובת IP**, והוא יכול לדבר TCP עם המחשב שלכם, בדיוק כמו האפליקציות ביחידה [TCP/IP](topic.html?id=tcp-ip). בלי חוטים, ובלי חומרה נוספת.

![נתב Wi-Fi באמצע. המחשב הנייד (192.168.1.20) וה-Nano ESP32 (192.168.1.50) מחוברים אליו שניהם ב-Wi-Fi, כך שהם באותה רשת ויכולים לשלוח זה לזה שורות טקסט ב-TCP בפורט 5000](assets/wireless/wifi-network.svg)

## שלב 1: מתחברים לרשת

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

פתחו את ה-Serial Monitor ורשמו את הכתובת שהוא מדפיס. תצטרכו אותה.

אם הוא אף פעם לא מתחבר:

- ה-ESP32 עובד רק ב-Wi-Fi של **2.4 GHz**, לא ב-5 GHz.
- רשתות עם **דף כניסה** (הרבה רשתות של בתי ספר ובתי מלון) לא יעבדו. הפעילו **נקודה חמה בטלפון** וחברו אליה גם את הכרטיס וגם את המחשב.
- יש הבדל בין אותיות גדולות לקטנות בשם הרשת ובסיסמה.

## שלב 2: מי מתחבר אל מי?

ב-TCP תמיד יש **שרת** שמחכה ו**לקוח** שמתחבר אליו. הכרטיס יכול להיות כל אחד מהם:

![למעלה: הכרטיס הוא הלקוח ומתחבר לשרת ה-PySide במחשב בכתובת 192.168.1.20:5000. למטה: הכרטיס הוא השרת, מאזין בפורט 5000, ולקוח ה-PySide במחשב מתחבר אל 192.168.1.50:5000](assets/wireless/wifi-client-server.svg)

| הכרטיס הוא... | משתמשים בזה כש | צריך לדעת |
|-----------------|-------------|----------|
| **לקוח** | הכרטיס **מדווח** למחשב אחד (קריאות חיישנים, יומן) | את הכתובת של המחשב |
| **שרת** | מחשב או טלפון **מבקשים** מהכרטיס דברים או שולחים לו פקודות | את הכתובת של הכרטיס |

## הכרטיס כלקוח

הכרטיס מתחבר לאפליקציית השרת מהפריט **שרת TCP/IP ב-PySide6** ושולח קריאה כל שנייה. שורות שהשרת שולח בחזרה מודפסות:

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

## הכרטיס כשרת

עכשיו הכרטיס מחכה בפורט 5000, ואפליקציית הלקוח מהפריט **לקוח TCP/IP ב-PySide6** מתחברת אליו (שנו את `HOST` לכתובת של הכרטיס). הכרטיס מבין את אותן פקודות כמו בפריט **תקשורת טורית ב-Arduino**:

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

> `WiFiClient` עובד בדיוק כמו `Serial`: יש לו `print()`, `println()`, `available()`, `read()` ו-`readStringUntil()`. כל מה שלמדתם על פרוטוקולי טקסט ביחידה [תקשורת טורית](topic.html?id=serial-communication) עובד גם כאן.

## סיכום

- `WiFi.begin(name, password)` מתחברת לרשת. חכו ל-`WL_CONNECTED`, ואז `WiFi.localIP()` נותנת את הכתובת של הכרטיס.
- השתמשו ב-Wi-Fi של **2.4 GHz** בלי דף כניסה. נקודה חמה בטלפון תמיד עובדת.
- **לקוח:** `client.connect(computerAddress, port)`, ואז `println()` כדי לשלוח.
- **שרת:** `WiFiServer server(port)`, `server.begin()`, ו-`server.accept()` בתוך `loop()` כדי לקבל את הלקוח.
- שלחו שורות טקסט, בדיוק כמו בפורט הטורי.
