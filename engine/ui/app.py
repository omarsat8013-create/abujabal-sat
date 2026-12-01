"""نقطة تشغيل واجهة ويندوز."""
import os
import sys

from engine.ui.main_window import run

if __name__ == "__main__":
    root = os.environ.get("SHATER_DATA", os.path.join(os.path.expanduser("~"), ".shater"))
    sys.exit(run(root))
