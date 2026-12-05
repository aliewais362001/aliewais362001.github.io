#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Hoda staging push sender: reads tokens from RTDB, sends due reminders via FCM v1."""
import json, os, sys, urllib.request, datetime
from google.oauth2 import service_account
from google.auth.transport.requests import Request

SA = json.loads(os.environ["FCM_SA"])
PROJECT = "hoda-baytuna"
RTDB = "https://hoda-baytuna-default-rtdb.europe-west1.firebasedatabase.app"
TZ = datetime.timezone(datetime.timedelta(hours=3))  # Asia/Riyadh (staging assumption)

def http(method, url, data=None, headers=None):
    r = urllib.request.Request(url, method=method,
        data=json.dumps(data).encode() if data is not None else None,
        headers=headers or {"Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=30) as resp:
        raw = resp.read().decode()
        return json.loads(raw) if raw else {}

def access_token():
    creds = service_account.Credentials.from_service_account_info(
        SA, scopes=["https://www.googleapis.com/auth/firebase.messaging"])
    creds.refresh(Request())
    return creds.token

def hm(s):  # "05:11" -> minutes
    h, m = s.split(":")[:2]
    return int(h) * 60 + int(m)

def main():
    now = datetime.datetime.now(TZ)
    mins = now.hour * 60 + now.minute
    today = now.date().isoformat()
    tokens = http("GET", RTDB + "/tokens.json") or {}
    if not tokens:
        print("no tokens"); return
    # one send per token: drop entries that share a token with a newer entry
    best = {}
    for tid, t in tokens.items():
        tk = t.get("token")
        if not tk:
            continue
        if tk not in best or (t.get("ts") or 0) > (tokens[best[tk]].get("ts") or 0):
            best[tk] = tid
    keep = set(best.values())
    tokens = {k: v for k, v in tokens.items() if k in keep}
    tok = access_token()
    sent_log = http("GET", RTDB + "/sent.json") or {}
    for tid, t in tokens.items():
        rem = t.get("rem") or {}
        ll = t.get("latlon")
        if ll and isinstance(ll, list):
            ts = int(datetime.datetime.now(datetime.timezone.utc).timestamp())
            pt = http("GET", f"https://api.aladhan.com/v1/timings/{ts}?latitude={ll[0]}&longitude={ll[1]}&method=4")["data"]["timings"]
        else:
            pt = http("GET", "https://api.aladhan.com/v1/timingsByCity?city=Buraydah&country=Saudi+Arabia&method=4")["data"]["timings"]
        fajr, sunrise, asr = hm(pt["Fajr"]), hm(pt["Sunrise"]), hm(pt["Asr"])
        slots = {
            "am": (fajr, fajr + 120, "أذكار الصباح", "حان وقت أذكار الصباح، تقبل الله منا ومنكم"),
            "pm": (asr + 120, asr + 240, "أذكار المساء", "حان وقت أذكار المساء، تقبل الله منا ومنكم"),
            "du": (sunrise + 15, sunrise + 135, "صلاة الضحى", "وقت صلاة الضحى: ركعتان تكتب لك صدقة عن كل مفصل"),
            "qy": (22 * 60, 22 * 60 + 30, "قيام الليل", "﴿وَالَّذِينَ يَبِيتُونَ لِرَبِّهِمْ سُجَّدًا وَقِيَامًا﴾ الفرقان ٦٤ · قم صلِّ ما تيسّر قبل النوم"),
            "sl": (22 * 60 + 30, 23 * 60 + 59, "وقت النوم", "حان وقت النوم على سنة: الوضوء والوتر وأذكار النوم"),
        }
        for k, (a, b, title, body) in slots.items():
            if not rem.get(k):
                continue
            if not (a <= mins <= min(b, a + 12)):
                continue
            if (sent_log.get(tid, {}).get(today) or {}).get(k):
                continue
            msg = {"message": {"token": t["token"], "notification": {"title": title, "body": body}}}
            try:
                http("POST", f"https://fcm.googleapis.com/v1/projects/{PROJECT}/messages:send",
                     msg, {"Authorization": "Bearer " + tok, "Content-Type": "application/json"})
                print("sent", tid, k)
            except Exception as e:
                print("send failed", tid, k, e)
                if "404" in str(e) or "UNREGISTERED" in str(e).upper():
                    try:
                        http("DELETE", RTDB + f"/tokens/{tid}.json")
                    except Exception:
                        pass
                continue
            http("PUT", RTDB + f"/sent/{tid}/{today}/{k}.json", True)

if __name__ == "__main__":
    main()
