def average(values):
    return sum(values) / len(values)


def find_user(users, user_id):
    return next(user for user in users if user["id"] == user_id)
