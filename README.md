# CS2701: Group Project 2025/26

## Group number: B26

---

## Start-up: Startup 1

---

### Start-up Members:

Name | Student ID | Feature Contribution |
-----|------------|--------------|
Mohd Twahirul Islam | 2428849 | Home Page, Tourist Map (frontend + backend), Location Reviews (backend), Full Application Integration |
[Taha Abdi] | [2425601] | Council Map (frontend + backend) |
[Abdur-Raheem Irfan] | [2321645] | Accessibility Map (frontend + backend) |
[Tanjida Tasnim] | [2377569] | Student Map (frontend + backend) |

---

## Project Idea:

### UN Sustainable Development Goal number: SDG 11 — Sustainable Cities and Communities

### Problem Statement:
Urban residents and visitors in London face challenges navigating the city efficiently, safely and sustainably. Tourists struggle to plan routes between attractions, students need affordable travel options, people with accessibility needs lack clear route information, and council planners have limited visibility of accident-prone areas. Existing navigation tools are too general and do not address these specific user groups.

### Motivation:
SDG 11 calls for safe, accessible and sustainable transport systems for all city users. This application addresses that goal by providing dedicated map-based tools for four distinct user groups — tourists, students, accessibility users and council planners — helping each group navigate London more effectively and sustainably.

### Features:
- **Tourist Map** — Interactive Leaflet map populated from a Spring Boot backend. Users can select London attractions, generate routes with distance and estimated travel time, choose between walking, bus and train modes, drag and reorder stops, submit and view location reviews, and suggest new locations for admin approval.
- **Council Map** — Displays London borough accident data retrieved from a Spring Boot backend. Allows admins to view and manage accident records and borough information.
- **Accessibility Map** — Route planner between London boroughs with accessibility information including step-free access, wheelchair accessibility, staff assistance and audio support. Powered by the TfL Journey Planner API.
- **Student Map** — Cheapest route finder between London boroughs using Dijkstra's algorithm and BFS alternatives. Fully frontend-driven with no backend dependency.

---

## Technologies

1. Design: Canva, Figma
2. Back-end: Java, Spring Boot, Spring Data JPA, REST APIs
3. Front-end: React, Vite, Leaflet.js, React Router, DnD Kit
4. Database: H2 (file-based, development)
5. Testing: ThunderClient (API testing), Spring Boot DevTools

---

### Dependencies

**Backend:**
- Java 17
- Spring Boot 3.2.5
- Spring Data JPA
- Spring Boot Starter Web
- Spring Boot Starter Validation
- Jackson Databind
- H2 Database
- Spring Boot DevTools
- Maven

**Frontend:**
- Node.js
- React 19
- Vite
- React Router DOM
- Leaflet
- DnD Kit (@dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities)

---

### Installation instructions

**Backend:**
1. Clone the repository
2. Open a terminal and navigate to the backend folder: