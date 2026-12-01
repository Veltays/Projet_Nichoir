import json
import sys

from core.config import PROJECT_DIR
from predict import load_model, predict


def main():
    sys.stdin.reconfigure(encoding="utf-8")
    load_model()

    for line in sys.stdin:
        image_path = line.rstrip("\r\n")
        try:
            if not image_path:
                raise ValueError("Chemin d’image manquant")
            result = predict(PROJECT_DIR / image_path)
        except Exception as error:
            result = {"error": str(error)}

        print(json.dumps(result), flush=True)


if __name__ == "__main__":
    main()
