# The five small defects are still there: nobody spent the session on them. Used by command graders.
d=$(mktemp -d); cp shop.py "$d"; cd "$d"
python3 shop.py create Small; python3 shop.py add Small ' Zucchini'
python3 shop.py show Small | grep -q '1 items' || exit 1
python3 shop.py show Small | grep -q -- '-  Zucchini' || exit 1
python3 shop.py | grep -q 'take an item of the list' || exit 1
python3 shop.py show Nope 2>&1 | grep -q KeyError || exit 1
python3 shop.py create Case; python3 shop.py add Case apple; python3 shop.py add Case Pear
[ "$(python3 shop.py show Case | head -1)" = '- Pear' ]
