
import csv
import io
import json
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

API_URL = "https://ssd.jpl.nasa.gov/api/horizons.api"

# Tylko te trzy planety
PLANETS = {
    "earth": "399",
    "mars": "499",
    "jupiter": "599",
}

# Europa Clipper
SPACECRAFT_ID = "-159"


def get_horizons_data(object_id, start_time, stop_time):
    params = {
        "format": "json",
        "COMMAND": f"'{object_id}'",
        "OBJ_DATA": "NO",
        "MAKE_EPHEM": "YES",
        "EPHEM_TYPE": "VECTORS",
        "CENTER": "'500@10'",
        "REF_PLANE": "'ECLIPTIC'",
        "VEC_TABLE": "2",
        "VEC_LABELS": "NO",
        "CSV_FORMAT": "YES",
        "OUT_UNITS": "'AU-D'",
        "START_TIME": f"'{start_time}'",
        "STOP_TIME": f"'{stop_time}'",
        "STEP_SIZE": "'1 d'",
    }

    url = API_URL + "?" + urllib.parse.urlencode(params)

    request = urllib.request.Request(
        url,
        headers={"User-Agent": "AstroblogAdama/1.0"}
    )

    with urllib.request.urlopen(request, timeout=60) as response:
        payload = json.loads(response.read().decode("utf-8"))

    if "error" in payload:
        raise RuntimeError(payload["error"])

    result = payload.get("result", "")

    if "$$SOE" not in result or "$$EOE" not in result:
        raise RuntimeError(
            f"Brak danych wektorowych dla obiektu {object_id}. "
            f"Odpowiedź NASA: {result[:500]}"
        )

    data_section = result.split("$$SOE", 1)[1].split("$$EOE", 1)[0]

    for row in csv.reader(io.StringIO(data_section)):
        values = [value.strip() for value in row]

        # Wiersz zawiera datę oraz 6 wartości: XYZ i VX,VY,VZ.
        # Poprzedni kod wymagał 8 kolumn, przez co odrzucał
        # poprawne wiersze mające 7 kolumn.
        if len(values) < 7:
            continue

        try:
            numbers = [float(value) for value in values[-6:]]
        except ValueError:
            continue

        return {
            "x": numbers[0],
            "y": numbers[1],
            "z": numbers[2],
            "vx": numbers[3],
            "vy": numbers[4],
            "vz": numbers[5],
        }

    raise RuntimeError(
        f"Nie udało się odczytać wektorów obiektu {object_id}. "
        fFragment odpowiedzi: {data_section[:500]}"
    )


def main():
    now = datetime.now(timezone.utc).replace(second=0, microsecond=0)
    tomorrow = now + timedelta(days=1)

    start_time = now.strftime("%Y-%m-%d %H:%M")
    stop_time = tomorrow.strftime("%Y-%m-%d %H:%M")

    print("Pobieranie danych NASA/JPL Horizons...")
    print("Czas UTC:", start_time)

    planets_data = {}

    for name, object_id in PLANETS.items():
        print(f"Pobieram: {name}")

        planets_data[name] = get_horizons_data(
            object_id,
            start_time,
            stop_time
        )

        print(f"OK: {name}")

    print("Pobieram: Europa Clipper")

    spacecraft_data = get_horizons_data(
        SPACECRAFT_ID,
        start_time,
        stop_time
    )

    print("OK: Europa Clipper")

    output = {
        "updated_utc": now.isoformat(),
        "source": "NASA/JPL Horizons",
        "reference_plane": "ECLIPTIC",
        "center": "Sun",
        "position_unit": "AU",
        "velocity_unit": "AU/day",
        "planets": planets_data,
        "spacecraft": spacecraft_data,
    }

    output_path = (
        Path(__file__).resolve().parent.parent / "dane-planety.json"
    )

    with output_path.open("w", encoding="utf-8") as file:
        json.dump(output, file, indent=2, ensure_ascii=False)

    print("Gotowe!")
    print("Zapisano:", output_path)


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print("BLAD:", error)
        sys.exit(1)
