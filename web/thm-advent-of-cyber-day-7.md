# TryHackMe â€” Advent of Cyber (Day 7): How Websites Work, DNS & HTTP

> [!NOTE]
> **Key Takeaway**
>
> Taking apart the phishing URL `https://tbfc-holiday-2026.thm/confirm` from Day 6 reveals both how the **GET Bandits** (Echo and Techo) harvested Wareville's system passwords and security-tool inventory via an HTML/CSS form (`background: #fdf6e3`, `POST /submit`), and how browsers load pages behind the scenes: **DNS resolution** (`tbfc-holiday-2026.thm` -> `10.10.87.42`) followed by **HTTP request/response** (`GET /confirm HTTP/1.1`, `User-Agent: Mozilla/5.0`, `200 OK`).

---

## Scenario Overview

McSkidy saved a local copy of the phishing site (`https://tbfc-holiday-2026.thm/confirm`) before the attackers took it offline. Using the interactive **How Websites Really Work** viewer, we inspect three layers:
1. **The Site** â€” What Wareville residents saw in the browser.
2. **The Code** â€” The underlying HTML and CSS source.
3. **The Request** â€” DNS resolution and the raw HTTP request/response exchange.

---

## 1. Building Blocks of a Web Page (HTML, CSS, JavaScript)

- **HTML (HyperText Markup Language):** Defines page structure using tags (`<html>`, `<head>`, `<body>`, `<h1>`, `<p>`, `<img>`, `<form>`).
- **CSS (Cascading Style Sheets):** Controls visual styling (colors, fonts, layout) via rules inside `<style>`.
- **JavaScript:** Adds dynamic behavior, animations, pop-ups, and client-side interactivity.

Inspecting **The Site** and **The Code** tabs side-by-side shows the **TBFC Holiday Gift Portal** using `background: #fdf6e3` and `<form method="POST" action="/submit">` to collect each resident's name, daily applications, **current system password**, and **security tools**.

![aoc-day7-site-and-code](../assets/aoc-day7-site-and-code.png)

---

## 2. DNS Resolution & HTTP Requests

Before rendering HTML, the browser resolves the domain name to an IP address via **DNS**, then opens an **HTTP** (or encrypted **HTTPS**) connection to request the path:

![aoc-day7-dns-lookup](../assets/aoc-day7-dns-lookup.png)

![aoc-day7-url-http-flow](../assets/aoc-day7-url-http-flow.jpg)

### Request & Response Breakdown
Opening **The Request** tab shows the exact HTTP exchange:
- **Request:** `GET /confirm HTTP/1.1`, `Host: tbfc-holiday-2026.thm`, `User-Agent: Mozilla/5.0`, `Accept: text/html`
- **Response:** `HTTP/1.1 200 OK`, `Content-Type: text/html`, `Content-Length: 1842`, `Set-Cookie: session=abc123; HttpOnly`

![aoc-day7-http-request-response](../assets/aoc-day7-http-request-response.png)

Common HTTP methods include `GET` (fetch a page), `POST` (submit form data/logins), and `DELETE` (remove a resource); common status codes include `200` (OK) and `404` (Not Found).

---

## Summary of Answers

| Question | Answer |
|---|---|
| Language defining web page structure with tags like `<p>` | `HTML` |
| Hex background value in The Code tab | `#fdf6e3` |
| Language for web page animation and interactivity | `JavaScript` |
| IP address of `tbfc-holiday-2026.thm` | `10.10.87.42` |
| `User-Agent` header sent by the browser | `Mozilla/5.0` |
| Status code returned by the web server | `200` |