# Timing with millis()

The first program everyone writes blinks an LED with `delay()`:

```c
void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);
}
```

It works, but during each `delay(500)` the board does **nothing else**. It can't read a button, check a sensor or blink a second LED. Real projects do many things "at the same time", so we need a way to wait without stopping. That way is `millis()`.

## What does `millis()` return?

`millis()` returns how many **milliseconds** have passed since the board was powered on or reset. It starts at 0 and keeps counting up by itself, in the background, while your program runs:

| Time since reset | `millis()` returns |
|------------------|--------------------|
| just started | 0 |
| half a second | 500 |
| one minute | 60000 |
| one hour | 3600000 |

Calling `millis()` takes almost no time, and it doesn't stop anything. It just tells you what time it is.

```c
void setup() {
  Serial.begin(115200);
}

void loop() {
  Serial.println(millis());   // watch the number grow
  delay(250);
}
```

## Always store it in `unsigned long`

`millis()` returns an `unsigned long`: a **32-bit**, **unsigned** (never negative) number. Keep every time value you get from it in a variable of the same type:

```c
unsigned long now = millis();             // right
unsigned long previous = 0;               // right

int startA = millis();                    // wrong: may turn negative
long startB = millis();                   // wrong: signed, see below
```

Why does the type matter? A variable has a fixed number of bits, so it can only hold numbers up to some limit:

| Type (on the Nano ESP32) | Range | Full after |
|--------------------------|-------|------------|
| `int`, `long` (32 bits, signed) | −2,147,483,648 to 2,147,483,647 | about **24.8 days**, then it jumps to a negative number |
| `unsigned long` (32 bits) | 0 to 4,294,967,295 | about **49.7 days**, then it starts again from 0 |

> **Coming from an Arduino Uno?** There `int` has only 16 bits, so `int start = millis();` already goes wrong after **32.7 seconds**. `unsigned long` is right on every board.

### Overflow: after 49.7 days the counter starts again

When `millis()` reaches 4,294,967,295 and adds one more, there is no 33rd bit to carry into. The number **overflows** (rolls over) back to 0, just like a car's odometer going from 999999 to 000000. A board that runs a greenhouse or a fridge for months *will* see this happen.

The good news: if you write your timing checks the right way, rollover does no harm at all.

### Why `now - previous` is still right after a rollover

Unsigned subtraction also wraps around. The result is always the real distance between the two times, **as long as that distance is shorter than 49.7 days**.

It's easier to see with a small type. A `uint8_t` has 8 bits and counts 0 to 255, then starts again at 0. Say we wrote down `previous = 250`, and 10 ticks later the counter has rolled over to `now = 4`:

```
4 - 250  =  -246         as an ordinary number
-246 + 256  =  10        as an 8-bit unsigned number: wrap around by 2^8
```

The answer is **10**, exactly the time that passed. A 32-bit `unsigned long` does the same thing, wrapping around by 2³² instead of 2⁸.

So write every check as **"how long since?"** and compare that to the interval:

```c
if (now - previous >= interval)   // right: correct even across the rollover
if (now >= previous + interval)   // wrong: previous + interval can overflow
```

In the wrong version, `previous + interval` may roll over to a small number while `now` is still huge, and the check fires again and again with no waiting at all.

## Scheduled tasks: blink without `delay()`

Here is the idea:

1. Remember **when** the task last ran, in an `unsigned long`.
2. On every pass through `loop()`, read the time.
3. If at least `interval` milliseconds have passed, do the task and remember the new time.
4. Otherwise do nothing, and let `loop()` move on at once.

```c
const unsigned long BLINK_INTERVAL = 500;   // ms between changes

unsigned long lastBlink = 0;                // millis() when we last toggled
int ledState = LOW;

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);             // the LED "L" on D13
}

void loop() {
  unsigned long now = millis();

  if (now - lastBlink >= BLINK_INTERVAL) {  // time for the next change?
    lastBlink = now;
    ledState = !ledState;                   // HIGH -> LOW -> HIGH ...
    digitalWrite(LED_BUILTIN, ledState);
  }

  // Nothing here waits, so loop() runs thousands of times a second
  // and has time for other jobs.
}
```

The LED blinks exactly like the `delay()` version, but `loop()` never stops. Most passes through `loop()` find that it isn't time yet and finish in a few microseconds.

## Two tasks at different intervals

Because nothing waits, you can add more tasks. Each one gets **its own** "last time" variable and **its own** interval. This program blinks the LED "L" every 500 ms, flashes the red part of the RGB LED every 120 ms, and prints a message every 2 seconds, all at once:

```c
// The RGB LED on the Nano ESP32 is "upside down": LOW turns it on.
const unsigned long BLINK_INTERVAL = 500;
const unsigned long FLASH_INTERVAL = 120;
const unsigned long PRINT_INTERVAL = 2000;

unsigned long lastBlink = 0;
unsigned long lastFlash = 0;
unsigned long lastPrint = 0;

int blinkState = LOW;
int flashState = HIGH;                       // HIGH = red off

void setup() {
  Serial.begin(115200);
  pinMode(LED_BUILTIN, OUTPUT);
  pinMode(LED_RED, OUTPUT);
  digitalWrite(LED_RED, flashState);
}

void loop() {
  unsigned long now = millis();              // read the clock once per pass

  // Task 1: the LED "L"
  if (now - lastBlink >= BLINK_INTERVAL) {
    lastBlink = now;
    blinkState = !blinkState;
    digitalWrite(LED_BUILTIN, blinkState);
  }

  // Task 2: the red LED, faster
  if (now - lastFlash >= FLASH_INTERVAL) {
    lastFlash = now;
    flashState = !flashState;
    digitalWrite(LED_RED, flashState);
  }

  // Task 3: a report on the Serial Monitor
  if (now - lastPrint >= PRINT_INTERVAL) {
    lastPrint = now;
    Serial.print("Running for ");
    Serial.print(now / 1000);
    Serial.println(" s");
  }
}
```

**Try it:** change the three intervals. The tasks never get in each other's way. Then add a fourth task of your own, with its own `last...` variable and interval. None of the tasks ever blocks `loop()`, so adding one doesn't slow down the others.

> **Never put `delay()` inside such a program.** One `delay(1000)` holds up *every* task for a whole second.

## Keeping a steady rhythm

`lastBlink = now;` starts the next interval from the moment the check *noticed* it was time. If `loop()` was a little late (say, 3 ms, because a print took a while), the next interval starts 3 ms late too, and over many hours those little delays add up.

When the rhythm must stay exact, for example a clock or a sample taken exactly every 100 ms, move the schedule forward by exactly one interval instead:

```c
if (now - lastSample >= SAMPLE_INTERVAL) {
  lastSample += SAMPLE_INTERVAL;            // the next slot, not "now"
  takeSample();
}
```

For blinking LEDs, either way is fine.

## A one-shot timer

The same subtraction also measures **how long something has been going on**, for example how long a button has been held down. Write down the time when it starts, then check the difference:

```c
const int BUTTON_PIN = D2;                  // to GND, with INPUT_PULLUP
unsigned long pressedAt = 0;
bool wasPressed = false;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);
  unsigned long now = millis();

  if (pressed && !wasPressed) {
    pressedAt = now;                        // the button just went down
  }
  wasPressed = pressed;

  // LED on only after the button has been held for 2 seconds
  digitalWrite(LED_BUILTIN, pressed && (now - pressedAt >= 2000));
}
```

This is the same timer the traffic light in the State Machines unit uses to know how long it has been in each state.

## And `micros()`?

`micros()` works exactly the same way, in **microseconds** (millionths of a second). It also returns an `unsigned long`, so it fills up much sooner: after about **71.6 minutes**. The `now - previous >= interval` check handles that rollover too. Use `micros()` for short, precise times, like the pulses of a servo or an ultrasonic sensor.

## Summary

- `millis()` returns the milliseconds since the board started. Reading it is instant and blocks nothing.
- Store time values in **`unsigned long`**. An `int` or `long` turns negative, and on an Uno an `int` fails after 32.7 seconds.
- After about **49.7 days** the counter rolls over to 0. `now - previous` stays correct across the rollover, so always write **`if (now - previous >= interval)`**, never `if (now >= previous + interval)`.
- A **scheduled task** = an `unsigned long` "last time" + an interval + that check. Give each task its own pair.
- Don't use `delay()` in a program that has to do more than one thing.

## Challenges

1. **Two speeds:** blink the LED "L" every 1000 ms and the green part of the RGB LED every 330 ms. Then make a potentiometer on A0 set the speed of the green LED, from 50 ms to 1000 ms, with `map()`.
2. **Uneven blink:** make the LED stay on for 100 ms and off for 900 ms. Hint: choose the interval according to `ledState`.
3. **Rollover by hand:** with `uint8_t` variables, calculate `now - previous` for `previous = 200` and `now = 30`. Check your answer on the board with `Serial.println((uint8_t)(now - previous));`.
4. **Reaction game:** after a random wait (`random(2000, 5000)` ms), turn the LED on. Measure with `millis()` how long the player takes to press the button on D2, and print it.
