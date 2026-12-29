# Sending Data over Bluetooth

Bluetooth connects two devices **directly**, with no router and no network: the board and a phone, or the board and a computer. The range is about 10 meters, which is plenty for a remote control or for reading a sensor from across the room.

## Bluetooth Low Energy (BLE)

The Nano ESP32 has **Bluetooth Low Energy** (BLE), the kind that phones, smart watches and fitness bands use. It does **not** have "classic" Bluetooth, so old Bluetooth serial examples (`BluetoothSerial.h`) and guides for HC-05 modules won't work with it.

BLE has its own words:

- The board **advertises**: it keeps announcing its name, "I'm here!", so phones can find it.
- A phone **connects** to it. Now the board is the **server** and the phone is the **client**.
- The data lives in **characteristics**, small named boxes of bytes, grouped into **services**. The phone can **write** into a box, and the board can **notify** the phone that a box has new data.

![The phone connects to the Nano ESP32. Inside the board is the UART service, with two characteristics: RX, which the phone writes "LED ON" into, and TX, through which the board notifies the phone of "light=1834"](assets/wireless/ble-uart.svg)

To keep things simple, we use a well-known service called the **Nordic UART Service** (NUS). It has exactly two characteristics, one for each direction, so it works just like a serial port: you send text lines both ways. Many phone apps know it.

| Characteristic | Direction | In the code |
|----------------|-----------|-------------|
| **RX** | Phone → board | The phone writes, the board's `onWrite()` runs |
| **TX** | Board → phone | The board calls `setValue()` and then `notify()` |

The long numbers in the code (`6E400001-...`) are the **UUIDs**, the "names" of the service and its characteristics. Copy them exactly, because that is how the apps recognize the service.

## The code

Nothing to install: the BLE library comes with the board. This program sends a light reading every second, and turns the LED on and off by command:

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

Give each board its own name in `BLEDevice::init()` (for example `"Nano-Dana"`), or the whole class will see ten boards with the same name.

## Test it with a phone

1. Install a BLE terminal app. **Bluefruit Connect** (Adafruit, Android and iPhone) works well. On Android, **Serial Bluetooth Terminal** works too.
2. Turn on Bluetooth on the phone. You don't need to pair the board in the phone's settings: connect **from inside the app**.
3. Find **Nano-ESP32** in the app's list and connect. In Bluefruit Connect, open **UART**.
4. You should see `light=...` arrive every second. Type `LED ON` and send it: the LED on the board turns on.

## Test it with a computer

The Python library **bleak** talks BLE on Windows, Mac and Linux (`pip install bleak`). The computer needs Bluetooth, which most laptops have:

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

> **Keep messages short.** One BLE write or notification carries only about **20 bytes** unless the two sides agree on more. A short line like `light=1834` is fine. For long messages, split them, or use Wi-Fi.

## Summary

- The Nano ESP32 has **BLE**, not classic Bluetooth.
- The board **advertises**, a phone or computer **connects**, and they exchange data through **characteristics**.
- The **Nordic UART Service** gives one characteristic for each direction: **RX** (phone → board) and **TX** (board → phone).
- Received data arrives in `onWrite()`. To send, call `setValue()` and then `notify()`.
- Test with a phone app such as Bluefruit Connect, or from Python with **bleak**.
