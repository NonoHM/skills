#!/bin/bash
# Splitting shared by the hooks of this folder (one definition).
# segments <command>: one line per simple command.
# - separators: && || ; | & newline ( ) { } ` $(
# - quotes and backslashes removed; paths normalised (// and /./ become /)
# Known limit: variables, aliases and other interpreters are not resolved.
segments() {
  sed -E 's/(\&\&|\|\||\$\(|[;|&(){}`])/\n/g' <<<"$1" \
    | tr -d "\"'\\\\" \
    | sed -E 's#/(\./)+#/#g; s#/{2,}#/#g'
}
