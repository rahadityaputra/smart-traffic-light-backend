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

#define RED_A 15
#define YELLOW_A 5
#define GREEN_A 4

#define RED_B 26 
#define YELLOW_B 32 
#define GREEN_B 33  

#define TRIG_A1 19  
#define ECHO_A1 22 

#define TRIG_A2 23  
#define ECHO_A2 21 

#define TRIG_B1 12 
#define ECHO_B1 13

#define TRIG_B2 14
#define ECHO_B2 27

WiFiClient espClient;
PubSubClient client(espClient);

unsigned long lastMsg = 0;
int durationA, distanceA1, distanceA2;
int durationB, distanceB1, distanceB2;

void setupPins() {
  pinMode(RED_A, OUTPUT);
  pinMode(YELLOW_A, OUTPUT);
  pinMode(GREEN_A, OUTPUT);

  pinMode(RED_B, OUTPUT);
  pinMode(YELLOW_B, OUTPUT);
  pinMode(GREEN_B, OUTPUT);

  pinMode(TRIG_A1, OUTPUT);
  pinMode(ECHO_A1, INPUT);
  pinMode(TRIG_B1, OUTPUT);
  pinMode(ECHO_B1, INPUT);
  pinMode(TRIG_A2, OUTPUT);
  pinMode(ECHO_A2, INPUT);
  pinMode(TRIG_B2, OUTPUT);
  pinMode(ECHO_B2, INPUT);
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
  if (signal == "GREEN") {
    if (lane == "A") {
      digitalWrite(GREEN_A, HIGH);
      digitalWrite(YELLOW_A, LOW);
      digitalWrite(RED_A, LOW);

      digitalWrite(GREEN_B, LOW);
      digitalWrite(YELLOW_B, LOW);
      digitalWrite(RED_B, HIGH);
    } else if(lane == "B") {
      digitalWrite(GREEN_A, LOW);
      digitalWrite(YELLOW_A, LOW);
      digitalWrite(RED_A, HIGH);

      digitalWrite(GREEN_B, HIGH);
      digitalWrite(YELLOW_B, LOW);
      digitalWrite(RED_B, LOW);
    }
    else {
      digitalWrite(GREEN_A, LOW);
      digitalWrite(YELLOW_A, LOW);
      digitalWrite(RED_A, HIGH);
      digitalWrite(GREEN_B, LOW);
      digitalWrite(YELLOW_B, LOW);
      digitalWrite(RED_B, HIGH);
    }
  } else if (signal == "YELLOW") {
    if(lane == "A"){
      digitalWrite(GREEN_A, LOW);
      digitalWrite(YELLOW_A, HIGH);
      digitalWrite(RED_A, LOW);

      digitalWrite(GREEN_B, LOW);
      digitalWrite(YELLOW_B, HIGH);
      digitalWrite(RED_B, LOW);
    }else if(lane == "B") {
      digitalWrite(GREEN_A, LOW);
      digitalWrite(YELLOW_A, LOW);
      digitalWrite(RED_A, HIGH);

      digitalWrite(GREEN_B, LOW);
      digitalWrite(YELLOW_B, HIGH);
      digitalWrite(RED_B, LOW);
    } else {
      digitalWrite(GREEN_A, LOW);
      digitalWrite(YELLOW_A, HIGH);
      digitalWrite(RED_A, LOW);

      digitalWrite(GREEN_B, LOW);
      digitalWrite(YELLOW_B, LOW);
      digitalWrite(RED_B, HIGH);
    }
  } else if (signal == "RED") {
    digitalWrite(GREEN_A, LOW);
      digitalWrite(YELLOW_A, LOW);
      digitalWrite(RED_A, HIGH);

      digitalWrite(GREEN_B, LOW);
      digitalWrite(YELLOW_B, LOW);
      digitalWrite(RED_B, HIGH);
  }
}

void reconnect() {
  while (!client.connected()) {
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

    distanceA1 = getDistance(TRIG_A1, ECHO_A1);
    distanceA2 = getDistance(TRIG_A2, ECHO_A2);
    distanceB1 = getDistance(TRIG_B1, ECHO_B1);
    distanceB2 = getDistance(TRIG_B2, ECHO_B2);

    
    String payload = "[";
    payload += "{\"lane\":\"A\",\"distance1\":" + String(distanceA1) + ", \"distance2\":" + String(distanceA2) + "},";
    payload += "{\"lane\":\"B\",\"distance1\":" + String(distanceB1) + ", \"distance2\":" + String(distanceB2) + "}";
    payload += "]";

    client.publish(publishTopic, payload.c_str());
  }
}
