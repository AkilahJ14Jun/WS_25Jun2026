**Initial Requirements Document: Modular Weighing Scale Web Application**  
**Version:** 1.0  
**Date:** [Current Date]  

---

### **1. Introduction**  
This document outlines the initial functional requirements for a modular web application designed for a weighing scale service provider. The system must capture vehicle weights (tare and loaded) via serial-connected scales, record transaction details, support multiple hardware interfaces, auto-manage customer data, and facilitate notifications. Requirements are structured using the **EARS (Easy Approach to Requirements Syntax)** format with clear user stories and acceptance criteria employing **WHEN, IF, WHILE, WHERE** keywords.

---

### **2. User Stories & Acceptance Criteria**

#### **2.1. Overall System Modularity & Hardware Support**  
**User Story:** As a system administrator, I want a modular web application that supports multiple weighing scales and IP cameras so that the system can be flexibly deployed across different weighing stations.  

**Acceptance Criteria:**  
- The system shall be architected as independent, loosely-coupled modules for **weighing operations**, **customer management**, **notifications**, and **hardware configuration**.  
- The system shall support simultaneous connections to **multiple serial weighing scales**, each uniquely identified by a configurable scale ID.  
- The system shall support configuration of **multiple IP cameras**, each assignable to specific weighing stations.  
- WHERE a new hardware device (scale or camera) is added, the system shall allow the administrator to assign it to a weighing station without affecting other modules.

---

#### **2.2. Weighing Operations & Weight Capture**  
**User Story:** As a weighing operator, I want to accurately capture tare and loaded weights along with all transaction details so that I can generate complete and error-free weighing records.  

**Acceptance Criteria:**  
- WHEN the operator initiates a new weighing transaction, IF a serial scale is selected and connected, THEN the system shall read the live weight from the assigned scale’s COM port and display it in the UI.  
- WHILE capturing the **tare weight**, the system shall record the weight value and associate it with the entered **vehicle registration number**.  
- WHEN capturing the **loaded weight**, IF the same vehicle registration number is used as in the tare record, THEN the system shall automatically link the loaded weight to the existing tare record and calculate the **net load weight** (loaded weight – tare weight).  
- The system shall capture and store the following fields for each weighing:  
  - Vehicle registration number (mandatory)  
  - Vehicle type (e.g., truck, lorry)  
  - Transaction date (default: current date; editable by operator)  
  - Tare weight (empty vehicle)  
  - Loaded weight (vehicle with load)  
  - Net load weight (auto-calculated)  
  - Customer name (searchable from master or new entry)  
  - Material loaded (free text)  
  - Customer location (city/place name, free text)  
  - Weighing charges (numeric, operator-entered or auto-calculated based on configurable rates)  
  - Payment mode (selected from predefined list: cash, GPay, net banking, IMPS, etc.)  
- WHERE multiple scales are configured, the operator shall be able to select the active scale for the current weighing from a dropdown list.

---

#### **2.3. Customer Management & Auto-Save**  
**User Story:** As a weighing operator, I want new customer contact numbers to be automatically saved to the master table so that customer data is centralized and reusable for future transactions.  

**Acceptance Criteria:**  
- WHEN a customer name and contact number are entered in the weighing form, IF the contact number **does not exist** in the customer master table, THEN the system shall automatically create a new customer record with the provided name and contact number.  
- WHEN searching for a customer by name or contact number, IF partial matches are found, THEN the system shall display a dropdown list of matching customers for selection.  
- WHERE a customer is selected from the search results, the system shall auto-fill the customer name and location fields in the weighing form.  
- The system shall prevent duplicate customer entries by checking for existing contact numbers during auto-save.

---

#### **2.4. Notifications via Telegram, Email, or WhatsApp**  
**User Story:** As a weighing operator, I want to send transaction details to customers via Telegram, email, or WhatsApp so that they receive immediate confirmation of their weighing.  

**Acceptance Criteria:**  
- WHEN a weighing record is successfully saved, IF the customer has valid contact details for at least one notification channel (e.g., Telegram chat ID, email address, WhatsApp number), THEN the system shall trigger a notification containing all weighing details (vehicle reg, weights, charges, etc.) via the **operator-selected channel(s)**.  
- The system shall allow the operator to manually choose the notification channel(s) per transaction, overriding any customer-preferred defaults if configured.  
- IF a notification fails to send (e.g., invalid recipient address, network error), THEN the system shall log the error with timestamp and reason, display a non-blocking warning to the operator, and allow retry.  
- WHERE multiple channels are available for a customer, the operator shall be able to select one or more channels for the same transaction.

---

#### **2.5. System Configuration (Scales, Cameras, Payment Modes)**  
**User Story:** As a system administrator, I want to configure weighing scales, IP cameras, and payment modes so that the system adapts to the hardware and business rules of each weighing station.  

**Acceptance Criteria:**  
- WHEN adding a new weighing scale, IF a serial port (COM port) is available on the server, THEN the admin shall be able to assign a unique scale ID, descriptive name, and COM port, and test the connection by reading a sample weight.  
- WHEN adding a new IP camera, IF the camera URL (RTSP/HTTP) is accessible, THEN the admin shall be able to assign a camera ID, name, and URL, and preview the video feed.  
- WHERE multiple scales and cameras are configured, the admin shall be able to assign specific scales and cameras to individual **weighing stations** (e.g., “Station A” uses Scale_01 and Camera_01).  
- The system shall allow the admin to define and manage the list of **payment modes** (e.g., cash, GPay, net banking, IMPS), which will appear as selectable options in the weighing form.  
- WHEN a weighing station is selected in the UI, IF scales or cameras are assigned to that station, THEN only those assigned devices shall be available for selection by the operator.

---

### **3. Non-Functional & Modularity Notes**  
- **Modularity:** Each functional module (weighing, customer, notifications, configuration) shall be independently deployable and replaceable via API-driven interfaces.  
- **Hardware Abstraction:** The serial scale interface and IP camera integration shall be encapsulated in separate service layers to allow easy addition/removal of devices.  
- **Data Persistence:** All weighing records, customer master data, and configuration settings shall be stored in a relational database with audit trails.  
- **Error Handling:** All hardware communication failures (scale/camera) shall be logged and presented as user-friendly alerts without crashing the application.  

---

### **4. Out of Scope (Initial Release)**  
- Advanced analytics or reporting dashboards.  
- Mobile app for operators (web-only for initial version).  
- Integration with accounting software (e.g., Tally, QuickBooks).  
- Automated rate calculation for weighing charges (manual entry only in v1).  
- Multi-language or multi-currency support.  

---

**Approvals:**  
Prepared by: [Your Name/Team]  
Reviewed by: [Stakeholder]  
Date: [Date]