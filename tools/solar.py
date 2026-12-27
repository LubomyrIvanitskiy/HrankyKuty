"""Download seasonal Sun tracks at the map origin in Kyiv civil time."""
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo
from urllib.parse import urlencode
from urllib.request import urlopen
import json

for day in ['2026-03-20','2026-06-21','2026-09-23','2026-12-21']:
    local = datetime.fromisoformat(day).replace(tzinfo=ZoneInfo('Europe/Kyiv'))
    start = local.astimezone(timezone.utc)
    params = dict(COMMAND='10', CENTER='coord@399', SITE_COORD='24.1603,49.46865,0.3',
                  EPHEM_TYPE='OBSERVER', QUANTITIES='4', CSV_FORMAT='YES',
                  START_TIME=start.strftime('%Y-%m-%d %H:%M'),
                  STOP_TIME=(start+timedelta(days=1)).strftime('%Y-%m-%d %H:%M'),
                  STEP_SIZE='10m', ANG_FORMAT='DEG', APPARENT='AIRLESS')
    url = 'https://ssd.jpl.nasa.gov/api/horizons.api?format=json&'+urlencode({k:"'"+v+"'" for k,v in params.items()})
    with urlopen(url,timeout=45) as response:
        result = json.load(response)
    data = result.get('result','')
    if '$$SOE' not in data:
        raise ValueError(result.get('error',data[:400]))
    track = []
    for line in data.split('$$SOE')[1].split('$$EOE')[0].strip().splitlines():
        az,el = map(float,line.rstrip(' ,').split(',')[-2:])
        assert 0<=az<360 and -90<=el<=90
        track.extend([round(az*1000),round(el*1000)])
    assert len(track)==290
    print('TRACK',day,local.strftime('%z'),json.dumps(track,separators=(',',':')))
