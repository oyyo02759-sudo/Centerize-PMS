# PMS Database Schema Blueprint (Thailand Multi-Property & Billing)

This schema design is tailored for a highly decoupled, cloud-native full-stack property management system (PMS) built on Google Cloud Platform (Firestore/Spanner/Cloud SQL) and integrated with Thai local payment gateways (Opn/Omise) and real-time triggers (WebSockets/PubSub).

---

## 1. Relational Map Overview

```mermaid
erDiagram
    PROJECTS ||--o{ ROOMS : "contains"
    PROJECTS ||--o{ SETTINGS : "has"
    ROOMS ||--o{ INVOICES : "billed_by"
    ROOMS ||--o{ MAINTENANCE_REQUESTS : "reported_for"
    USERS }|--o{ PROJECTS : "accesses (RBAC)"
```

---

## 2. Document/Table Blueprints

### Collection: `projects`
*Specifies general multi-tenant properties/dormitories.*

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "ProjectDocument",
  "type": "object",
  "properties": {
    "id": { "type": "string", "description": "Unique project identifier (e.g., 'property-a')" },
    "name": { "type": "string", "description": "Display name of property (e.g., Grand Residency)" },
    "address": { "type": "string", "description": "Full localized address in Thailand" },
    "phone": { "type": "string", "description": "Contact phone number for office administration" },
    "logoEmoji": { "type": "string", "description": "Emoji placeholder for icon representation" },
    "logoUrl": { "type": "string", "description": "URL to custom uploaded project logo stored in Cloud Storage" },
    "roomsCount": { "type": "integer", "description": "Target room capacity allocation count" },
    "basePrice": { "type": "number", "description": "Default rental baseline price in THB" },
    "currency": { "type": "string", "default": "THB" },
    "recipient": {
      "type": "object",
      "properties": {
        "name": { "type": "string" },
        "bankName": { "type": "string" },
        "accountNumber": { "type": "string" },
        "promptpayId": { "type": "string", "description": "Registered PromptPay Citizen ID/Phone for EMVCo QR code" }
      },
      "required": ["name", "bankName", "accountNumber", "promptpayId"]
    },
    "branding": {
      "type": "object",
      "properties": {
        "primaryColor": { "type": "string", "default": "#D0643E" },
        "secondaryColor": { "type": "string", "default": "#EB8E6E" },
        "textColor": { "type": "string", "default": "#37160A" },
        "backgroundColor": { "type": "string", "default": "#FDF5F3" }
      }
    },
    "createdAt": { "type": "string", "format": "date-time" },
    "updatedAt": { "type": "string", "format": "date-time" }
  },
  "required": ["id", "name", "address", "phone", "recipient"]
}
```

---

### Collection: `rooms`
*Rooms metadata with visual row mappings and real-time status tracking.*

```json
{
  "title": "RoomDocument",
  "type": "object",
  "properties": {
    "id": { "type": "string", "description": "Mappable room document ID" },
    "projectId": { "type": "string", "description": "Foreign key reference to project ID" },
    "roomNumber": { "type": "string", "description": "Room identifier number (e.g., '101')" },
    "status": { 
      "type": "string", 
      "enum": ["AVAILABLE", "OCCUPIED", "PENDING_PAYMENT", "MAINTENANCE_REQUIRED", "RESERVED", "CLEANING"] 
    },
    "monthlyRent": { "type": "number", "description": "Current room-specific pricing tier in THB" },
    "guestName": { "type": "string", "description": "Name of currently checked-in tenant" },
    "guestPhone": { "type": "string", "description": "Contact number for text or LINE alerts" },
    "checkedInAt": { "type": "string", "format": "date" },
    "utilities": {
      "type": "object",
      "properties": {
        "waterLastMeter": { "type": "number", "description": "Previous billing meter units" },
        "waterPricePerUnit": { "type": "number", "default": 18.00 },
        "electricityLastMeter": { "type": "number", "description": "Previous electricity meter units" },
        "electricityPricePerUnit": { "type": "number", "default": 7.00 }
      }
    }
  },
  "required": ["id", "projectId", "roomNumber", "status", "monthlyRent"]
}
```

---

### Collection: `invoices`
*Outstanding logs with Opn payment gateway metadata fields.*

```json
{
  "title": "InvoiceDocument",
  "type": "object",
  "properties": {
    "id": { "type": "string" },
    "projectId": { "type": "string" },
    "roomId": { "type": "string" },
    "roomNumber": { "type": "string" },
    "guestName": { "type": "string" },
    "amount": { "type": "number" },
    "issuedDate": { "type": "string", "format": "date" },
    "dueDate": { "type": "string", "format": "date" },
    "status": { "type": "string", "enum": ["PAID", "UNPAID", "OVERDUE"] },
    "description": { "type": "string" },
    "breakdown": {
      "type": "object",
      "properties": {
        "rent": { "type": "number" },
        "electricityUnits": { "type": "number" },
        "electricityAmount": { "type": "number" },
        "waterUnits": { "type": "number" },
        "waterAmount": { "type": "number" }
      }
    },
    "gatewayMetadata": {
      "type": "object",
      "properties": {
        "provider": { "type": "string", "description": "Payment gateway provider baseline (e.g. 'Opn' or 'Omise')" },
        "chargeId": { "type": "string", "description": "External payment gateway charge tracker" },
        "resolvedAt": { "type": "string", "format": "date-time" },
        "webhookSignature": { "type": "string", "description": "Verification token for webhooks authentication" }
      }
    }
  }
}
```

---

### Collection: `maintenance_requests`
*Compliance queue logged for admin alerts review within 2 days.*

```json
{
  "title": "MaintenanceDocument",
  "type": "object",
  "properties": {
    "id": { "type": "string" },
    "projectId": { "type": "string" },
    "roomId": { "type": "string" },
    "roomNumber": { "type": "string" },
    "title": { "type": "string" },
    "description": { "type": "string" },
    "status": { "type": "string", "enum": ["PENDING", "IN_PROGRESS", "RESOLVED"] },
    "reportedAt": { "type": "string", "format": "date" },
    "resolvedAt": { "type": "string", "format": "date" },
    "reportedImage": { "type": "string", "description": "Optional Cloud Storage base64 or URL showing damage indicator" }
  }
}
```

---

### Collection: `users_roles`
*Role-Based Access Control configuration supporting Owners, Admins, Staff and Technicians.*

```json
{
  "title": "UserRoleDocument",
  "type": "object",
  "properties": {
    "userId": { "type": "string" },
    "email": { "type": "string" },
    "role": { "type": "string", "enum": ["OWNER", "ADMIN", "STAFF", "TECHNICIAN"] },
    "allowedProjects": { "type": "array", "items": { "type": "string" }, "description": "Lists scope of property access IDs" }
  }
}
```

---

## 3. Decoupling Interface Architecture
To guarantee seamless replacement of Opn/Omise payment systems or scalable WebSocket updates in later phases, ensure the app interfaces follow standard interface patterns in backend services:

```typescript
// Payment Gateway interface definition
export interface IPaymentGateway {
  generateDynamicPromptPayPayload(promptPayId: string, amount: number): Promise<string>;
  initiateChargeWebhookHandler(rawPayload: Record<string, any>, signature: string): Promise<boolean>;
}

// Real-Time Notification Provider
export interface INotificationBroker {
  dispatchRealtimeUpdate(roomEvent: { roomId: string; status: string; projectId: string }): void;
  sendSMSAlert(phone: string, text: string): Promise<void>;
}
```
*By writing custom wrappers around specific gateway libraries, the property manager can scale or hot-swap systems with zero modifications to room registry workflows.*
