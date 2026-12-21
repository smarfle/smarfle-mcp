---
name: smarfle
description: Use the Smarfle MCP server to work with a home service business (pest control, cleaning, lawn care, HVAC, plumbing) - customers, jobs, open times and bookings, estimates, invoices, services and the customer Inbox. Use when the user asks about their schedule, a customer, an unpaid invoice, an estimate, a booking or a customer message in Smarfle.
---

# Smarfle

Smarfle is field service software for home service businesses. The `smarfle` MCP server reads and updates one business: the business whose owner or manager approved the connection.

## Start every task with get_business

Call `get_business` first. It returns the business's time zone, today's date there, its hours and booking rules, and what this connection may do. Use that date for "today" and "tomorrow", never the date on the user's computer.

## Reading

- Schedule: `list_jobs` for a day or range, `get_job` for one job.
- Customers: `find_customers` by name, email, phone or company, then `get_customer`.
- Money: `list_invoices` (status sent or overdue means unpaid), `get_invoice` for line items and payments.
- Prices: `list_services`. Quote prices from this list.
- Estimates: `list_estimates`, `get_estimate`.
- Inbox: `list_conversations`, `get_conversation`.
- What changed: `get_new_events` with the cursor from the last call (start without one).

## Booking, moving and canceling visits

1. Call `find_open_times` (with the `job_id` when moving a visit) and offer only the times it returns.
2. Book with `book_visit`, move with `move_visit`, cancel with `cancel_visit`.
3. Book, move or cancel only what the customer agreed to, at the exact time they agreed to.

## Messages, estimates and other changes

- `create_customer`, `update_customer`, `add_note` and `request_job` change records but never contact the customer. `request_job` sends a job request the office confirms.
- `send_message`, `create_estimate`, `send_estimate` and the booking tools follow the access the owner gave this connection: either a draft or request the office sends or confirms, or sent directly (texts only between 8 AM and 9 PM business time). Each result's status says which. Tell the user exactly what happened.
- A written estimate line is only for work the services list does not cover.

## Privacy

Customer contact details are private business data. Show them only to the signed-in business user, never in public files, commits or shared documents.

Guides: https://www.smarfle.com/docs/mcp-tools
