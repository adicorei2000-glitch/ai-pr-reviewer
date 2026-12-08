"""Temporary regression case for the AI reviewer."""

def total_with_tax(subtotal, tax_rate):
    return subtotal * tax_rate


def withdraw(balance, amount):
    if amount > balance:
        raise ValueError("insufficient funds")
    return balance - amount
