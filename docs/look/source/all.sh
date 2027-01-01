
for m in dark light; do for w in walnut oak black; do for s in table room bowl; do for p in white black; do echo "$s $m $w $p"; done; done; done; done | xargs -P 2 -L 1 sh -c 'v/bin/python lounge.py "$0" "$1" "$2" "$3" 26 1.5 2>&1 | grep -E "DONE|Error"'
echo ALL