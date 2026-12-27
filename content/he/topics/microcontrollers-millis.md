# תזמון עם millis()‎

התוכנית הראשונה שכולם כותבים מהבהבת נורה עם `delay()`:

```c
void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);
}
```

היא עובדת, אבל בזמן כל `delay(500)` הלוח **לא עושה שום דבר אחר**. הוא לא יכול לקרוא כפתור, לבדוק חיישן או להבהב נורה שנייה. פרויקטים אמיתיים עושים הרבה דברים "באותו זמן", אז אנחנו צריכים דרך לחכות בלי לעצור. הדרך הזאת היא `millis()`.

## מה `millis()` מחזירה?

`millis()` מחזירה כמה **מילישניות** עברו מאז שהלוח הודלק או אותחל (reset). היא מתחילה מ-0 וממשיכה לספור למעלה לבד, ברקע, בזמן שהתוכנית שלכם רצה:

| הזמן מאז האתחול | `millis()` מחזירה |
|------------------|--------------------|
| רק התחיל | 0 |
| חצי שנייה | 500 |
| דקה | 60000 |
| שעה | 3600000 |

קריאה ל-`millis()` לוקחת כמעט אפס זמן, והיא לא עוצרת שום דבר. היא רק אומרת לכם מה השעה.

```c
void setup() {
  Serial.begin(115200);
}

void loop() {
  Serial.println(millis());   // watch the number grow
  delay(250);
}
```

## תמיד שמרו אותה ב-`unsigned long`

`millis()` מחזירה `unsigned long`: מספר של **32 ביטים**, **בלי סימן** (אף פעם לא שלילי). שמרו כל ערך זמן שאתם מקבלים ממנה במשתנה מאותו טיפוס:

```c
unsigned long now = millis();             // right
unsigned long previous = 0;               // right

int startA = millis();                    // wrong: may turn negative
long startB = millis();                   // wrong: signed, see below
```

למה הטיפוס חשוב? למשתנה יש מספר קבוע של ביטים, ולכן הוא יכול להחזיק מספרים רק עד גבול מסוים:

| טיפוס (על ה-Nano ESP32) | טווח | מתמלא אחרי |
|--------------------------|-------|------------|
| `int`, `long` ‏(32 ביטים, עם סימן) | ‎−2,147,483,648 עד 2,147,483,647 | בערך **24.8 ימים**, ואז קופץ למספר שלילי |
| `unsigned long` ‏(32 ביטים) | 0 עד 4,294,967,295 | בערך **49.7 ימים**, ואז מתחיל שוב מ-0 |

> **מגיעים מ-Arduino Uno?** שם ל-`int` יש רק 16 ביטים, אז `int start = millis();` משתבש כבר אחרי **32.7 שניות**. `unsigned long` נכון על כל לוח.

### גלישה: אחרי 49.7 ימים המונה מתחיל מחדש

כש-`millis()` מגיעה ל-4,294,967,295 ומוסיפה עוד אחד, אין ביט 33 להעביר אליו את הנשא. המספר **גולש** (overflow, rollover) חזרה ל-0, בדיוק כמו מד הקילומטרים של מכונית שעובר מ-999999 ל-000000. לוח שמפעיל חממה או מקרר במשך חודשים *יראה* את זה קורה.

החדשות הטובות: אם כותבים את בדיקות הזמן בדרך הנכונה, הגלישה לא מזיקה בכלל.

### למה `now - previous` נשאר נכון גם אחרי גלישה

גם חיסור של מספרים בלי סימן מסתובב. התוצאה היא תמיד המרחק האמיתי בין שני הזמנים, **כל עוד המרחק הזה קצר מ-49.7 ימים**.

קל יותר לראות את זה עם טיפוס קטן. ל-`uint8_t` יש 8 ביטים והוא סופר מ-0 עד 255, ואז מתחיל שוב מ-0. נניח שרשמנו `previous = 250`, ו-10 תקתוקים אחר כך המונה גלש ל-`now = 4`:

```
4 - 250  =  -246         as an ordinary number
-246 + 256  =  10        as an 8-bit unsigned number: wrap around by 2^8
```

התשובה היא **10**, בדיוק הזמן שעבר. `unsigned long` של 32 ביטים עושה את אותו הדבר, רק מסתובב ב-2³² במקום ב-2⁸.

אז כתבו כל בדיקה בצורה של **"כמה זמן עבר מאז?"** והשוו את זה למרווח:

```c
if (now - previous >= interval)   // right: correct even across the rollover
if (now >= previous + interval)   // wrong: previous + interval can overflow
```

בגרסה השגויה, `previous + interval` עלול לגלוש למספר קטן בזמן ש-`now` עדיין ענק, והבדיקה מתקיימת שוב ושוב בלי לחכות בכלל.

## משימות מתוזמנות: הבהוב בלי `delay()`

זה הרעיון:

1. זכרו **מתי** המשימה רצה בפעם האחרונה, במשתנה `unsigned long`.
2. בכל סיבוב של `loop()`, קראו את השעה.
3. אם עברו לפחות `interval` מילישניות, בצעו את המשימה וזכרו את הזמן החדש.
4. אחרת אל תעשו כלום, ותנו ל-`loop()` להמשיך מיד.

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

הנורה מהבהבת בדיוק כמו בגרסה עם `delay()`, אבל `loop()` אף פעם לא נעצרת. ברוב הסיבובים של `loop()` מתברר שעוד לא הגיע הזמן, והם מסתיימים תוך כמה מיקרו-שניות.

## שתי משימות במרווחים שונים

מכיוון ששום דבר לא מחכה, אפשר להוסיף עוד משימות. כל אחת מקבלת משתנה "פעם אחרונה" **משלה** ומרווח **משלה**. התוכנית הזאת מהבהבת את הנורה "L" כל 500 ms, מהבהבת את החלק האדום של נורת ה-RGB כל 120 ms, ומדפיסה הודעה כל 2 שניות, הכול בבת אחת:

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

**נסו:** שנו את שלושת המרווחים. המשימות אף פעם לא מפריעות זו לזו. אחר כך הוסיפו משימה רביעית משלכם, עם משתנה `last...` ומרווח משלה. אף משימה לא חוסמת את `loop()`, ולכן הוספת משימה לא מאטה את האחרות.

> **אף פעם אל תכניסו `delay()` לתוכנית כזאת.** `delay(1000)` אחד עוצר את *כל* המשימות לשנייה שלמה.

## לשמור על קצב קבוע

`lastBlink = now;` מתחיל את המרווח הבא מהרגע שבו הבדיקה *שמה לב* שהגיע הזמן. אם `loop()` איחרה קצת (נניח 3 ms, כי הדפסה לקחה זמן), גם המרווח הבא מתחיל באיחור של 3 ms, ואחרי הרבה שעות האיחורים הקטנים האלה מצטברים.

כשהקצב חייב להישאר מדויק, למשל בשעון או בדגימה כל 100 ms בדיוק, קדמו את לוח הזמנים במרווח אחד בדיוק:

```c
if (now - lastSample >= SAMPLE_INTERVAL) {
  lastSample += SAMPLE_INTERVAL;            // the next slot, not "now"
  takeSample();
}
```

בשביל נורות מהבהבות, שתי הדרכים בסדר.

## טיימר חד-פעמי

אותו חיסור מודד גם **כמה זמן משהו כבר נמשך**, למשל כמה זמן מחזיקים כפתור לחוץ. רשמו את הזמן כשזה מתחיל, ואז בדקו את ההפרש:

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

זה אותו טיימר שהרמזור ביחידת מכונות מצבים משתמש בו כדי לדעת כמה זמן הוא כבר בכל מצב.

## ומה עם `micros()`?

`micros()` עובדת בדיוק באותה דרך, ב**מיקרו-שניות** (מיליוניות שנייה). גם היא מחזירה `unsigned long`, אז היא מתמלאת הרבה יותר מהר: אחרי בערך **71.6 דקות**. הבדיקה `now - previous >= interval` מטפלת גם בגלישה הזאת. השתמשו ב-`micros()` לזמנים קצרים ומדויקים, כמו הפולסים של סרוו או של חיישן אולטרסוני.

## סיכום

- `millis()` מחזירה את מספר המילישניות מאז שהלוח התחיל לעבוד. הקריאה שלה מיידית ולא חוסמת שום דבר.
- שמרו ערכי זמן ב-**`unsigned long`**. `int` או `long` הופכים לשליליים, ועל Uno ‏`int` נכשל אחרי 32.7 שניות.
- אחרי בערך **49.7 ימים** המונה גולש ל-0. ‏`now - previous` נשאר נכון גם אחרי הגלישה, אז תמיד כתבו **`if (now - previous >= interval)`**, ואף פעם לא `if (now >= previous + interval)`.
- **משימה מתוזמנת** = משתנה `unsigned long` של "פעם אחרונה" + מרווח + הבדיקה הזאת. לכל משימה זוג משלה.
- אל תשתמשו ב-`delay()` בתוכנית שצריכה לעשות יותר מדבר אחד.

## אתגרים

1. **שתי מהירויות:** הבהבו את הנורה "L" כל 1000 ms ואת החלק הירוק של נורת ה-RGB כל 330 ms. אחר כך תנו לפוטנציומטר על A0 לקבוע את מהירות הנורה הירוקה, מ-50 ms עד 1000 ms, עם `map()`.
2. **הבהוב לא שווה:** גרמו לנורה לדלוק 100 ms ולכבות 900 ms. רמז: בחרו את המרווח לפי `ledState`.
3. **גלישה ביד:** עם משתנים מטיפוס `uint8_t`, חשבו את `now - previous` עבור `previous = 200` ו-`now = 30`. בדקו את התשובה על הלוח עם `Serial.println((uint8_t)(now - previous));`.
4. **משחק תגובה:** אחרי המתנה אקראית (`random(2000, 5000)` ms), הדליקו את הנורה. מדדו עם `millis()` כמה זמן לוקח לשחקן ללחוץ על הכפתור ב-D2, והדפיסו את זה.
