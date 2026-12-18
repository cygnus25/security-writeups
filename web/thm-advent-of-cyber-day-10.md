# TryHackMe â€” Advent of Cyber (Day 10): Let Myself In (SQLi Auth Bypass)

> [!NOTE]
> **Key Takeaway**
>
> Following the **GET Bandits**' signature on the **Bank of Wareville Admin Portal**, we bypass the login form without a password using **SQL injection** (`' OR 1=1 --`). By closing the username string literal (`'`), injecting an always-true tautology (`OR 1=1`), and commenting out the password check (`--`), the backend query returns a valid row and grants access to the admin dashboard and the Bandits' Operation Files. Parameterised queries (prepared statements) prevent this by treating input strictly as data.

---

## Scenario Overview

An alert fires on the **Bank of Wareville Admin Portal**: the GET Bandits bypassed the login page and left a stash of their files on the dashboard. Using the portal's live **Query Preview** panel, we examine how user input is interpolated into the backend SQL query, craft a classic authentication-bypass payload, and review how parameterised queries eliminate the flaw.

```mermaid
flowchart LR
    A["Normal Query<br/>WHERE username = 'mcskidy' AND password = '...'"] --> B["Inject Quote + Tautology + Comment<br/>' OR 1=1 --"]
    B --> C["Rewritten Query<br/>WHERE username = '' OR 1=1 -- ' AND password = ''"]
    C --> D["Admin Dashboard<br/>(Bypass + Operation Files)"]
```

---

## 1. Authentication Bypass & SQL Injection Anatomy

Common authentication-bypass vectors include default credentials, logic flaws (`isAdmin=false` tampering), session/token replay, and **SQL injection (SQLi)**.

A vulnerable login query concatenates user input directly:

```sql
SELECT * FROM users WHERE username = 'mcskidy' AND password = 'letmein';
```

Entering `' OR 1=1 --` into the `username` field rewrites the query into:

```sql
SELECT * FROM users WHERE username = '' OR 1=1 -- ' AND password = '';
```

- `'` closes the `username` string literal early (`username = ''`).
- `OR 1=1` introduces a **tautology** (always true), making the `WHERE` clause match every row in `users`.
- `--` starts a **SQL comment**, causing the database to ignore the trailing `' AND password = '';` check.

---

## 2. Remediation: Parameterised Queries

Instead of string concatenation, **parameterised queries** (prepared statements) bind user input as typed parameters. The database treats `' OR 1=1 --` strictly as a literal username string rather than executable SQL syntax.

---

## Summary of Answers

| Question | Answer |
|---|---|
| Vulnerability allowing SQL manipulation via user input | `SQL injection` |
| Flag on admin dashboard after bypassing login | Completed in room |
| SQL defence treating input as data rather than code | `Parameterised queries` |
| Name for the `--` sequence in SQL | `Comment` (SQL comment) |