
import csv
import io
import json
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

API_URL = "https://ssd.jpl.nasa.gov/api/horizons.api"
OUTPUT_FILE = Path(__file__).resolve().parents[1] / "dane-planety.json"

PLANETS = {
    "Mercury": "199",
    "Venus": "299",
    "Earth": "399",
    "Mars": "499",
    "Jupiter": "599",
    "Saturn": "699",
    "Uranus": "799",
    "Neptune": "899",
}

SPACECRAFT_ID = "-159"


def request_horizons(command, epoch):
    """Pobiera jeden heliocentryczny wektor z JPL Horizons."""

    params = {
        "format": "json",
        "COMMAND": f"'{command}'",
        "OBJ_DATA": "NO",
        "MAKE_EPHEM": "YES",
        "EPHEM_TYPE": "VECTORS",
        "CENTER": "'500@10'",
        "REF_PLANE": "ECLIPTIC",
        "REF_SYSTEM": "ICRF",
        "OUT_UNITS": "AU-D",
        "VEC_TABLE": "2",
        "VEC_CORR": "NONE",
        "CSV_FORMAT": "YES",
        "VEC_LABELS": "YES",
        "TIME_TYPE": "UT",
        "TLIST_TYPE": "CAL",
        "TLIST": f"'{epoch}'",
    }

    url = API_URL + "?" + urllib.parse.urlencode(params)
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "EuropaClipperMissionTracker/1.0",
            "Accept": "application/json",
        },
    )

    last_error = None

    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                payload = json.loads(response.read().decode("utf-8"))

            if payload.get("error"):
                raise RuntimeError(payload["error"])

            result = payload.get("result", "")
            vector = parse_vector(result)

            if vector is None:
                raise RuntimeError(
                    "Horizons nie zwrócił poprawnego wiersza wektorów."
                )

            return vector

        except Exception as exc:
            last_error = exc
            print(
                f"Próba {attempt + 1}/3 dla obiektu {command} nie powiodła się: {exc}"
            )
            if attempt < 2:
                time.sleep(3 * (attempt + 1))

    raise RuntimeError(str(last_error))


def parse_vector(result):
    """Odczytuje pierwszy wiersz pomiędzy znacznikami $$SOE i $$EOE."""

    if "$$SOE" not in result or "$$EOE" not in result:
        return None

    table = result.split("$$SOE", 1)[1].split("$$EOE", 1)[0]

    for row in csv.reader(io.StringIO(table)):
        row = [cell.strip() for cell in row]

        if len(row) < 8:
            continue

        try:
            # Kolumny: JD, data kalendarzowa, X, Y, Z, VX, VY, VZ
            values = [float(value) for value in row[-6:]]

            x, y, z, vx, vy, vz = values

            return {
                "x": x,
                "y": y,
                "z": z,
                "vx": vx,
                "vy": vy,
                "vz": vz,
            }

        except (ValueError, TypeError):
            continue

    return None


def main():
    now = datetime.now(timezone.utc)
    epoch = now.strftime("%Y-%m-%d %H:%M")

    output = {
        "updated_utc": now.isoformat(),
        "epoch_utc": epoch,
        "source": "NASA/JPL Horizons",
        "coordinate_center": "Sun (500@10)",
        "coordinate_plane": "ECLIPTIC",
        "position_units": "AU",
        "velocity_units": "AU/day",
        "planets": {},
        "spacecraft": None,
        "errors": [],
    }

    print(f"Pobieranie danych dla epoki UTC: {epoch}")

    # Pobieranie planet
    for name, object_id in PLANETS.items():
        try:
            output["planets"][name] = request_horizons(
                object_id, epoch
            )
            print(f"OK: {name}")
        except Exception as exc:
            message = f"{name}: {exc}"
            output["errors"].append(message)
            print(f"BŁĄD: {message}")

        # Krótka przerwa pomiędzy zapytaniami
        time.sleep(0.5)

    # Pobieranie pozycji Europa Clipper
    try:
        output["spacecraft"] = request_horizons(
            SPACECRAFT_ID, epoch
        )
        print("OK: Europa Clipper")
    except Exception as exc:
        output["spacecraft_error"] = (
            "Nie udało się pobrać pozycji Europa Clipper "
            f"z Horizons dla identyfikatora {SPACECRAFT_ID}: {exc}"
        )
        output["errors"].append(output["spacecraft_error"])
        print(output["spacecraft_error"])

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    temporary_file = OUTPUT_FILE.with_suffix(".tmp")
    temporary_file.write_text(
        json.dumps(output, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    temporary_file.replace(OUTPUT_FILE)

    print(f"Zapisano dane do: {OUTPUT_FILE}")
    print(f"Pobrano planet: {len(output['planets'])}/8")
    print(
        "Pozycja sondy:",
        "dostępna" if output["spacecraft"] else "niedostępna",
    )


if __name__ == "__main__":
    main()
