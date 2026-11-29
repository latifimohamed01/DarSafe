# 🏘️ DarSafe – Automated Secure Gated Platform
 
A smart residential management platform designed to modernize and automate the operations of gated communities. DarSafe centralizes access control, communication, maintenance tracking, shared-space reservations, and IoT-based automation in a single system. The platform consists of a Flutter mobile application for residents, a React-based web dashboard for administrators and staff, a Node.js backend API, and ESP32-based IoT devices.
 
## 📁 Project Structure
 
```text
DarSafe/
│
├── darsafe-mobile/             # Flutter Mobile Application (Residents)
│   ├── lib/
│   │   ├── core/
│   │   ├── data/
│   │   └── presentation/
│   └── pubspec.yaml
│
├── darsafe-web/                # React Web Dashboard (Admin, Security, Maintenance)
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── security/
│   │   │   └── maintenance/
│   │   └── services/
│   └── package.json
│
├── darsafe-backend/            # Node.js REST API
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── config/
│   ├── .env
│   └── package.json
│
├── darsafe-iot/                # ESP32 firmware (gate control, parking, sensors)
│   └── src/
│
└── database/
    └── schema.sql              # SQLite3 schema
```
 
## 👥 User Roles
 
| Role | Responsibilities |
|---|---|
| Resident | Manage guest access, chat with neighbors, reserve shared spaces, schedule events, report incidents. |
| Administrator | Manage user accounts, configure access rules, approve events and reservations, generate reports. |
| Security Agent | Monitor alerts, verify visitors, examine gate access logs. |
| Maintenance Agent | View repair requests, update repair status, add technical reports. |
 
## 📱 Mobile Application – Residents
 
The mobile application gives residents a simple way to interact with their community and the residence services.
 
| Screen | Description |
|---|---|
| Login | Secure authentication with account credentials. |
| Account Creation | Registration of a new resident account. |
| Profile | Display and manage personal information. |
| Messaging | Private chat with other residents and with the administration. |
| Community Feed | View community news and announcements. |
| Book Shared Area | Reserve common facilities (stadium, pool, etc.). |
| Schedule Events | Propose and manage community events. |
| Report an Incident | Report a problem or maintenance request, with photo or location. |
| Incident Status | Track the progress of reported incidents. |
| Guest Access | Manage visitor invitations, guest passes, and vehicle registration. |
| Notifications | Receive real-time security alerts and notifications. |
 
## 🖥️ Web Application – Administration & Staff
 
The web dashboard provides role-based access to the people in charge of managing and securing the residence.
 
### 🔐 Authentication (All Staff)
 
| Screen | Description |
|---|---|
| Login | Secure authentication with role-based access control. |
 
### 👨‍💻 Administrator Dashboard
 
| Screen | Description |
|---|---|
| Create User | Create new user accounts and assign roles. |
| Modify User | Update user account information. |
| Deactivate / Activate Account | Deactivate or reactivate user accounts. |
| Shared Spaces | Manage availability and pricing of common areas. |
| Events & Reservations | Approve community events and reservations. |
| Reports | Generate incident, consumption, and activity reports. |
 
### 🛡️ Security Agent Dashboard
 
| Screen | Description |
|---|---|
| Visitor Access | Verify and validate temporary visitor access. |
| Gate Log Access | Examine entry and exit logs. |
| Alerts | Receive and handle alerts (intrusion, fire, unauthorized access). |
 
### 🔧 Maintenance Agent Dashboard
 
| Screen | Description |
|---|---|
| Maintenance Requests | Consult pending repair requests. |
| Update Repair Status | Change the status of a work order. |
| Technical Reports | Document completed repairs. |
| Parking Database | Manage the parking database. |
 
## 📡 IoT Components
 
DarSafe integrates low-cost IoT devices to automate physical access points and monitor the residence.
 
| Feature | Description |
|---|---|
| Automated Gate Opening | Servo motor controlled by an ESP32 microcontroller. |
| Parking Monitoring | Real-time parking space occupancy detection using infrared / ultrasonic sensors. |
| Fire Detection | Flame sensor (KY-026) triggering alerts and alarms. |
| Environment Sensing | Temperature, humidity, and light sensors (DHT11, LM393). |
| Local Feedback | Buzzer, LED, and LCD display for alarms and system status. |
 
IoT components were validated in a simulated environment using [Wokwi](https://wokwi.com) before real-hardware deployment.
 
## 🏗️ Architecture
 
The platform follows a modular layered design (presentation, application, security, data, and monitoring layers):
 
- The **mobile and web applications** communicate with the backend through **RESTful APIs**.
- The **backend** handles business logic, authentication, and communication with the database and IoT devices.
- **IoT devices** send and receive real-time data (gate state, parking occupancy, alerts) through the backend.
## 🔮 Future Improvements
 
The following features are planned as potential future enhancements:
 
- Full deployment of all platform modules on real IoT hardware.
- Machine-learning-based anomaly detection for security monitoring.
- Migration to a more scalable database engine for larger communities.
- Progressive rollout within the community for iterative validation.
- Energy consumption optimization through smart metering integration.
## 🛠️ Technologies Used
 
- **Mobile:** Flutter & Dart
- **Frontend:** React.js
- **Backend:** Node.js
- **Database:** SQLite3 (see `database/schema.sql`)
- **IoT:** ESP32 microcontroller (C++ / MicroPython)
- **Tools:** Visual Studio Code, Figma, Postman, SQLiteStudio, Wokwi
## 🎓 Academic Context
 
Bachelor's thesis (Software Engineering) – Faculty of NTIC, University of Abdelhamid Mehri – Constantine 2, session May 2026.
 
- **Authors:** Bouaroudj Youcef, Bendaoud Omar El Farouk, Latifi Mohamed Ala Eddine
- **Supervisor:** Dr. Amel Dembri
 
