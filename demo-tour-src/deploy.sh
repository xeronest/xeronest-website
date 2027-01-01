#!/bin/bash
# Demo welcome + guided tour + "Make it mine" bar (1 Jan 2027). Screen files only: app.js, demo-tour.mjs, media/demo/*. No restart, no database.
# Run through: XN_BRYAN_YES='...' xeronest-deploy "Demo: welcome, guided tour, Make it mine" /root/demotour/deploy.sh   (DRY=1: checks only)
set -u -o pipefail
C=/root/demotour; BIZ=/srv/vanta-forge/staging/business; TS=$(date -u +%Y%m%dT%H%M%SZ); RB=$C/rollback-$TS
log(){ echo "[$(date -u +%H:%M:%S)] $*"; }; m5(){ md5sum | cut -c1-32; }
(cd $C && md5sum -c --quiet tested.md5) || { log "ABORT: new files are not the tested ones"; exit 1; }
[ "$(m5 < $BIZ/app.js)" = "$(m5 < $C/live/app.js)" ] || { log "ABORT: live app.js changed since the build"; exit 1; }
[ ! -e $BIZ/demo-tour.mjs ] || { log "ABORT: demo-tour.mjs already live"; exit 1; }
[ "${DRY:-}" = 1 ] && { log "DRY RUN: every check passed against live; nothing changed"; exit 0; }
mkdir -p $RB && chmod 700 $RB && cp $BIZ/app.js $RB/app.js || { log "ABORT: backup failed"; exit 1; }
rb(){ log "!! ROLLBACK"; install -m 644 $RB/app.js $BIZ/app.js.new && mv $BIZ/app.js.new $BIZ/app.js; rm -f $BIZ/demo-tour.mjs; rm -rf $BIZ/media/demo; log "rolled back"; exit 1; }
mkdir -p $BIZ/media/demo && install -m 644 $C/new/media/demo/*.jpg $BIZ/media/demo/ && install -m 644 $C/new/demo-tour.mjs $BIZ/demo-tour.mjs || rb
H=https://app.xeronest.com
[ "$(curl -s --max-time 10 "$H/demo-tour.mjs?cb=$TS" | m5)" = "$(m5 < $C/new/demo-tour.mjs)" ] || { log "demo-tour.mjs not served as tested"; rb; }
curl -sI --max-time 10 "$H/demo-tour.mjs?cb=$TS" | grep -qi 'content-type:.*javascript' || { log "demo-tour.mjs has the wrong type"; rb; }
[ "$(curl -s --max-time 10 "$H/media/demo/t7-inbox.jpg?cb=$TS" | m5)" = "$(m5 < $C/new/media/demo/t7-inbox.jpg)" ] || { log "pictures not served"; rb; }
install -m 644 $C/new/app.js $BIZ/app.js.new && mv $BIZ/app.js.new $BIZ/app.js || rb
[ "$(curl -s --max-time 10 "$H/app.js?cb=$TS" | m5)" = "$(m5 < $C/new/app.js)" ] || { log "served app.js differs"; rb; }
log "== DEPLOY_DEMOTOUR_DONE (rollback: $RB/app.js; the tour files can stay, nothing else loads them)"
