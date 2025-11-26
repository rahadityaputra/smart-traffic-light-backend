#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

const char* ssid = "LIVERPOOL X BARCELONA";
const char* password = "juarabro";
const char* mqtt_server = "192.168.43.231"; 
const int mqtt_port = 1883;

const char* publishTopic = "traffic/sensors";
const char* MQTT_TOPIC_SUB = "traffic/control";
const char* commandTopic = "traffic/command";

#define RED_C 32
#define YELLOW_C 22
#define GREEN_C 23

#define TRIG_C2 15
#define ECHO_C2 4

#define TRIG_C1 18
#define ECHO_C1 19

WiFiClient espClient;
PubSubClient client(espClient);

unsigned long lastMsg = 0;
int durationC1,durationC2, distanceC1, distanceC2;

void setupPins() {
  pinMode(RED_C, OUTPUT);
  pinMode(YELLOW_C, OUTPUT);
  pinMode(GREEN_C, OUTPUT);

  pinMode(TRIG_C2, OUTPUT);
  pinMode(ECHO_C2, INPUT);
  pinMode(TRIG_C1, OUTPUT);
  pinMode(ECHO_C1, INPUT);
}

int getDistance(int trigPin, int echoPin) {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  long duration = pulseIn(echoPin, HIGH, 6000);
  int distance = duration * 0.034 / 2;
  return distance;
}

void setLights(int red, int yellow, int green, bool state) {
  digitalWrite(red, state && red != -1);
  digitalWrite(yellow, state && yellow != -1);
  digitalWrite(green, state && green != -1);
}

void controlLights(String lane, String signal) {
  if(signal == "GREEN") {
    if(lane == "C"){
      digitalWrite(GREEN_C, HIGH);
      digitalWrite(YELLOW_C, LOW);
      digitalWrite(RED_C, LOW);
    } else if(lane == "B") {
      digitalWrite(RED_C, HIGH);
      digitalWrite(GREEN_C, LOW);
      digitalWrite(YELLOW_C, LOW);
    } else {
      digitalWrite(RED_C, HIGH);
      digitalWrite(GREEN_C, LOW);
      digitalWrite(YELLOW_C, LOW);
    }
  } else if (signal == "YELLOW") {
    if(lane == "C"){
      digitalWrite(RED_C, LOW);
      digitalWrite(GREEN_C, LOW);
      digitalWrite(YELLOW_C, HIGH);
    } else {
      digitalWrite(RED_C, LOW);
      digitalWrite(GREEN_C, LOW);
      digitalWrite(YELLOW_C, HIGH);
    }
  } else if (signal == "RED") {
      digitalWrite(GREEN_C, LOW);
      digitalWrite(YELLOW_C, LOW);
      digitalWrite(RED_C, HIGH);
  }
}

void reconnect() {
  while (!client.connected()) {
    Serial.print("Attempting MQTT connection...");
    if (client.connect("ESP32Traffic")) {
      Serial.println("connected");
      client.subscribe(MQTT_TOPIC_SUB);
    } else {
      Serial.print("failed, rc=");
      Serial.print(client.state());
      Serial.println(" try again in 3 seconds");
      delay(3000);
    }
  }
}

void callback(char* topic, byte* payload, unsigned int length) {
  String message = "";
  for (int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  
  Serial.print("Pesan diterima di topik [");
  Serial.print(topic);
  Serial.print("]: ");
  Serial.println(message);

  if (strcmp(topic, MQTT_TOPIC_SUB) == 0) {
    DynamicJsonDocument doc(128);
    DeserializationError error = deserializeJson(doc, message);
    if (!error) {
      String lane = doc["lane"];
      String signal = doc["signal"];
      Serial.println("Lane yang hijau = ");
      Serial.println(lane);
      Serial.println("signalnya = ");
      Serial.println(signal);
      controlLights(lane, signal);
    }
    Serial.println(message);
  }
}

void setupWiFi() {
  delay(10);
  Serial.println();
  Serial.print("Connecting to ");
  Serial.println(ssid);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected");
  Serial.println(WiFi.localIP());
}

void setup() {
  Serial.begin(115200);
  setupPins();
  setupWiFi();
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(callback);
} 

void loop() {
  if (!client.connected()) reconnect();
  client.loop();

  unsigned long now = millis();
  if (now - lastMsg > 1000) {
    lastMsg = now;

    distanceC1 = getDistance(TRIG_C1, ECHO_C1);
    distanceC2 = getDistance(TRIG_C2, ECHO_C2);

    String payload = "[";
    payload += "{\"lane\":\"C\",\"distance1\":" + String(distanceC1) + ",\"distance2\":" + String(distanceC2) + "}";
    payload += "]";
    client.publish(publishTopic, payload.c_str());
    Serial.println("Published: " + payload);
  }

}
