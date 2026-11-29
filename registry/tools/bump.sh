#!/bin/sh
# usage: bump.sh  -> new build id in stage-t4x1 and stage-mgr-v7c4 (json + updategate.js)
cd /tmp/sp; N=$(date +%Y-%m-%d.%H%M)
for d in stage-t4x1 stage-mgr-v7c4; do echo "{\"build\":\"$N\"}" > $d/build.json; sed -i "s/var BUILD = '[^']*'/var BUILD = '$N'/" $d/updategate.js; done; echo $N
