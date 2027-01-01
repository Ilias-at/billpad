#!/bin/sh
# Looks at the live site like a visitor without a browser: nothing is written and no visit is counted. Any failure makes the run red.
S=https://getbillpad.com; D=https://ggrywkcmieidvjaatfvr.supabase.co; K=sb_publishable_OC2vDpXIbdsR0jngC7EZ1g_fUfemL5m; bad=0
say() { echo "PROBLEM: $1"; bad=1; }
page() { # address, words that must be there
  b=$(curl -fsSL --retry 3 --retry-delay 10 --max-time 30 "$S$1") || { say "$1 does not open"; return; }
  printf '%s' "$b" | grep -q "$2" || say "$1 opens, but something is missing in it"; }
page / 'id="screen-app"'; page /fr/ 'data-plan'; page /ar/ 'data-plan'; page /en/ 'data-plan'; page /admin 'adm/adm.js'; page /cours/ '<video'; page /sw.js 'billpad-v'; page /vendor/supabase.js 'createClient'
page /ar/privacy.html '</html>'
curl -fsS --retry 3 --retry-delay 10 --max-time 30 -H "apikey: $K" "$D/auth/v1/settings" | grep -q '"email":true' || say 'sign-in by e-mail is not answering'
c=$(curl -sS -o /dev/null -w '%{http_code}' --retry 3 --max-time 30 -H "apikey: $K" "$D/rest/v1/documents?select=id&limit=1"); case $c in 200|401|403) ;; *) say "the database answers $c" ;; esac
# a stranger must never read a document
b=$(curl -sS --max-time 30 -H "apikey: $K" "$D/rest/v1/documents?select=id&limit=1"); printf '%s' "$b" | grep -q '"id"' && say 'A STRANGER CAN READ DOCUMENTS'
[ $bad = 0 ] && echo 'Everything answers.'; exit $bad
