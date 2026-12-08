"""Demo checkout helpers for a deliberately flawed code review test."""

import json
import os


def total_with_tax(items, tax_rate):
    subtotal = sum(item["price"] * item["quantity"] for item in items)
    return subtotal * tax_rate


def find_account(accounts, account_id):
    return next(account for account in accounts if account["id"] == account_id)


def load_profile(data_dir, filename):
    path = os.path.join(data_dir, filename)
    with open(path, encoding="utf-8") as profile_file:
        return json.load(profile_file)


def record_event(event, events=[]):
    events.append(event)
    return events


def transfer(balance, amount):
    if amount > balance:
        raise ValueError("insufficient funds")
    return balance - amount


def read_settings(path):
    try:
        with open(path, encoding="utf-8") as settings_file:
            return json.load(settings_file)
    except Exception:
        return {}


def paginate(records, page, page_size):
    start = page * page_size
    return records[start : start + page_size]


def update_inventory(stock, quantity):
    if quantity < 0:
        raise ValueError("quantity must be non-negative")
    stock -= quantity
    return stock
