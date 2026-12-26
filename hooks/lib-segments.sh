#!/bin/bash
# Splitting shared by the hooks of this folder (one definition).
# segments <command>: one line per simple command.
# - separators: && || ; | & newline ( ) { } ` $(
# - quotes and backslashes removed; paths normalised (// and /./ become /)
# Known limit: variables, aliases and other interpreters are not resolved.
segments() {
  # A backslash at the end of a line continues the command.
  sed -E ':a;N;$!ba;s/\\\n/ /g' <<<"$1"$'\n' \
    | sed -E 's/(\&\&|\|\||\$\(|[;|&(){}`])/\n/g' \
    | tr -d "\"'\\\\" \
    | sed -E 's#/(\./)+#/#g; s#/{2,}#/#g'
}
