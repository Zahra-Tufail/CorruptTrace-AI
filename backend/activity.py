
from models import ActivityLog

def log_activity(db, user_id, action, details=None):
    entry = ActivityLog(
        user_id=user_id,
        action=action,
        details=details
    )

    db.add(entry)
    db.commit()
