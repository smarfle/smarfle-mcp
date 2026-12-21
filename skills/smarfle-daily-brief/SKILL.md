---
name: smarfle-daily-brief
description: Build a short daily brief for a Smarfle business - today's jobs, customers waiting for a reply, unpaid and overdue invoices, and what changed since the last brief. Use when the user asks for their day, a morning summary, what needs attention, or "what's happening" in Smarfle.
---

# Smarfle daily brief

Use the `smarfle` MCP server. Keep the brief to what needs the owner today.

1. `get_business` for the business name, time zone and today's date there.
2. `list_jobs` for today. List each job by time: customer, service, address town, technician if given, status. Flag jobs still `requested` (the office has not confirmed them).
3. `list_conversations` and pick the customers waiting for a reply or with unread messages. One line each with the latest message, shortened.
4. `list_invoices` with status `overdue`, then `sent`. Give the count and total for each, and name the three oldest overdue ones.
5. `list_estimates` and note estimates sent but not yet accepted.
6. If the user keeps a cursor from an earlier brief, `get_new_events` with it and add a "Since last time" section (payments, accepted estimates, moved or completed jobs). Give the user the new cursor.

Format: four short sections (Today, Waiting for a reply, Money, Since last time), times in the business's time zone, no customer phone numbers or emails unless the user asks.

Do not send messages, book or change anything while building the brief. Offer the next step instead (for example "Draft a reply to Dana?").
