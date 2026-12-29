# שליחת נתונים ב-Bluetooth

Bluetooth מחבר שני מכשירים **ישירות**, בלי נתב ובלי רשת: את הכרטיס וטלפון, או את הכרטיס ומחשב. הטווח הוא בערך 10 מטרים, וזה מספיק בהחלט לשלט רחוק או לקריאת חיישן מהצד השני של החדר.

## Bluetooth Low Energy (BLE)

ל-Nano ESP32 יש **Bluetooth Low Energy** (BLE), הסוג שטלפונים, שעונים חכמים וצמידי כושר משתמשים בו. אין לו Bluetooth "קלאסי", ולכן דוגמאות ישנות של Bluetooth טורי (`BluetoothSerial.h`) ומדריכים למודולי HC-05 לא יעבדו איתו.

ל-BLE יש מילים משלו:

- הכרטיס **מפרסם** (advertise): הוא מכריז שוב ושוב על השם שלו, "אני כאן!", כדי שטלפונים ימצאו אותו.
- טלפון **מתחבר** אליו. עכשיו הכרטיס הוא ה**שרת** והטלפון הוא ה**לקוח**.
- הנתונים נמצאים ב**מאפיינים** (characteristics), קופסאות קטנות עם שם שמכילות בתים, שמקובצות ב**שירותים** (services). הטלפון יכול **לכתוב** לתוך קופסה, והכרטיס יכול **להודיע** (notify) לטלפון שיש בקופסה נתונים חדשים.

![הטלפון מתחבר ל-Nano ESP32. בתוך הכרטיס יש את שירות ה-UART, עם שני מאפיינים: RX, שהטלפון כותב לתוכו "LED ON", ו-TX, שדרכו הכרטיס מודיע לטלפון "light=1834"](assets/wireless/ble-uart.svg)

כדי לשמור על פשטות, נשתמש בשירות מוכר שנקרא **Nordic UART Service** (NUS). יש לו בדיוק שני מאפיינים, אחד לכל כיוון, ולכן הוא עובד בדיוק כמו פורט טורי: שולחים שורות טקסט לשני הכיוונים. הרבה אפליקציות לטלפון מכירות אותו.

| מאפיין | כיוון | בקוד |
|----------------|-----------|-------------|
| **RX** | טלפון ← כרטיס | הטלפון כותב, ו-`onWrite()` של הכרטיס רצה |
| **TX** | כרטיס ← טלפון | הכרטיס קורא ל-`setValue()` ואז ל-`notify()` |

המספרים הארוכים בקוד (`6E400001-...`) הם ה-**UUID**-ים, ה"שמות" של השירות ושל המאפיינים שלו. העתיקו אותם בדיוק, כי כך האפליקציות מזהות את השירות.

## הקוד

אין מה להתקין: ספריית ה-BLE מגיעה עם הכרטיס. התוכנית הזו שולחת קריאת אור כל שנייה, ומדליקה ומכבה את הנורית לפי פקודה:

```c
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLE2902.h>

#define SERVICE_UUID "6E400001-B5A3-F393-E0A9-E50E24DCCA9E"   // Nordic UART Service
#define RX_UUID      "6E400002-B5A3-F393-E0A9-E50E24DCCA9E"   // phone -> board
#define TX_UUID      "6E400003-B5A3-F393-E0A9-E50E24DCCA9E"   // board -> phone

BLECharacteristic *txChar;
bool connected = false;

// Called when a phone connects or disconnects
class ConnectionEvents : public BLEServerCallbacks {
  void onConnect(BLEServer *server) {
    connected = true;
  }
  void onDisconnect(BLEServer *server) {
    connected = false;
    server->startAdvertising();          // so a phone can find us again
  }
};

// Called when the phone writes to RX
class ReceiveEvents : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *rx) {
    String cmd = rx->getValue().c_str();
    cmd.trim();                          // remove '\n' and spaces
    Serial.println("got: " + cmd);
    if (cmd == "LED ON")  digitalWrite(LED_BUILTIN, HIGH);
    if (cmd == "LED OFF") digitalWrite(LED_BUILTIN, LOW);
  }
};

void setup() {
  Serial.begin(115200);
  pinMode(LED_BUILTIN, OUTPUT);

  BLEDevice::init("Nano-ESP32");         // the name the phone will see
  BLEServer *server = BLEDevice::createServer();
  server->setCallbacks(new ConnectionEvents());

  BLEService *service = server->createService(SERVICE_UUID);
  txChar = service->createCharacteristic(TX_UUID, BLECharacteristic::PROPERTY_NOTIFY);
  txChar->addDescriptor(new BLE2902());  // lets the phone turn notifications on
  BLECharacteristic *rxChar = service->createCharacteristic(RX_UUID, BLECharacteristic::PROPERTY_WRITE);
  rxChar->setCallbacks(new ReceiveEvents());
  service->start();

  BLEAdvertising *adv = BLEDevice::getAdvertising();
  adv->addServiceUUID(SERVICE_UUID);     // tell phones that we have a UART
  adv->start();
  Serial.println("Advertising as Nano-ESP32");
}

void loop() {
  if (connected) {
    String msg = "light=" + String(analogRead(A0)) + "\n";
    txChar->setValue((uint8_t *)msg.c_str(), msg.length());
    txChar->notify();                    // send it to the phone
  }
  delay(1000);
}
```

תנו לכל כרטיס שם משלו ב-`BLEDevice::init()` (למשל `"Nano-Dana"`), אחרת כל הכיתה תראה עשרה כרטיסים עם אותו שם.

## בדיקה עם טלפון

1. התקינו אפליקציית מסוף BLE. **Bluefruit Connect** (של Adafruit, ל-Android ול-iPhone) עובדת טוב. ב-Android גם **Serial Bluetooth Terminal** עובדת.
2. הפעילו Bluetooth בטלפון. לא צריך לצמד (pair) את הכרטיס בהגדרות של הטלפון: מתחברים **מתוך האפליקציה**.
3. מצאו את **Nano-ESP32** ברשימה של האפליקציה והתחברו. ב-Bluefruit Connect, פתחו את **UART**.
4. אתם אמורים לראות `light=...` מגיע כל שנייה. כתבו `LED ON` ושלחו: הנורית על הכרטיס נדלקת.

## בדיקה עם מחשב

ספריית ה-Python **bleak** מדברת BLE ב-Windows, ב-Mac וב-Linux (`pip install bleak`). המחשב צריך Bluetooth, ורוב המחשבים הניידים כוללים אותו:

```python
import asyncio
from bleak import BleakClient, BleakScanner

RX_UUID = "6E400002-B5A3-F393-E0A9-E50E24DCCA9E"   # we write here
TX_UUID = "6E400003-B5A3-F393-E0A9-E50E24DCCA9E"   # the board notifies here

def received(sender, data):
    print("board says:", data.decode().strip())

async def main():
    board = await BleakScanner.find_device_by_name("Nano-ESP32")
    if board is None:
        print("Board not found")
        return
    async with BleakClient(board) as client:
        await client.start_notify(TX_UUID, received)
        await client.write_gatt_char(RX_UUID, b"LED ON\n")
        await asyncio.sleep(10)        # listen for 10 seconds
        await client.write_gatt_char(RX_UUID, b"LED OFF\n")

asyncio.run(main())
```

> **שמרו על הודעות קצרות.** כתיבה או הודעה אחת ב-BLE נושאת רק בערך **20 בתים**, אלא אם שני הצדדים מסכימים על יותר. שורה קצרה כמו `light=1834` זה בסדר. הודעות ארוכות פצלו, או השתמשו ב-Wi-Fi.

## סיכום

- ל-Nano ESP32 יש **BLE**, לא Bluetooth קלאסי.
- הכרטיס **מפרסם**, טלפון או מחשב **מתחבר**, והם מחליפים נתונים דרך **מאפיינים**.
- ה-**Nordic UART Service** נותן מאפיין אחד לכל כיוון: **RX** (טלפון ← כרטיס) ו-**TX** (כרטיס ← טלפון).
- נתונים שמתקבלים מגיעים ל-`onWrite()`. כדי לשלוח, קוראים ל-`setValue()` ואז ל-`notify()`.
- בודקים עם אפליקציה בטלפון כמו Bluefruit Connect, או מ-Python עם **bleak**.
